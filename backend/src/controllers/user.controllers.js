// TODO: within registerUser add the AVATAR functionality. have to be done. -> DONE
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";
import { User } from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getSuperAdminConfig } from "../utils/superAdmin.js";
import { getAllowedOrigins } from "../utils/origins.js";

const isProd = process.env.NODE_ENV === "production";

function getAuthCookieOptions() {
  // Cross-site cookies (Vercel -> Render) require: sameSite=None + secure=true
  // Keep dev workable over plain HTTP.
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  };
}

// writing "generateAccessAndRefreshTokens" function to generate them and use below.
// we dont use "asyncHandler" here because this function is not a controller function, its just a utility function to generate tokens that is going to be used in other controllers.
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    //finding the user in DB on the basis of "userId" and generating access and refresh token
    const user = await User.findById(userId)
    // generate tokens (synchronous jwt.sign in model)
    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()

    //saving refresh token in Db, when we try to save it in DB using "user" and not mongoose "User" then mongoose user model kicks in(password field) so to stop that we add "{validateBeforeSave: false}" to stop validating anything else.
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })

    // after saving to DB return it.
    return { accessToken, refreshToken }
  } catch (error) {
    throw new ApiError(500, "Something went wrong while generating access and refresh token")
  }
}

// 1️⃣ registerUser
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, interests, latitude, longitude, location: locationBody } = req.body || {};

  const { email: superAdminEmail } = getSuperAdminConfig();

  // Validate required fields
  const nameValid = typeof name === "string" && name.trim().length > 0;
  const emailValid = typeof email === "string" && email.trim().length > 0;
  const passwordValid = typeof password === "string" && password.trim().length > 0;
  if (!nameValid || !emailValid || !passwordValid) {
    throw new ApiError(400, "Name, email, and password are required");
  }

  if (superAdminEmail && email.trim().toLowerCase() === superAdminEmail) {
    throw new ApiError(403, "This email is reserved");
  }

  // Check email uniqueness
  const existing = await User.findOne({ email: email.trim().toLowerCase() });
  if (existing) {
    throw new ApiError(409, "Email already in use");
  }

  // Hash password
//   const hashedPassword = await bcrypt.hash(password, 10);

  // Build GeoJSON Point location from either explicit location or lat/lon
  let location;
  if (locationBody) {
    const type = locationBody?.type;
    const coords = locationBody?.coordinates;
    const validType = type === "Point";
    const validCoords = Array.isArray(coords) && coords.length === 2 &&
      Number.isFinite(Number(coords[0])) && Number.isFinite(Number(coords[1]));
    if (!validType || !validCoords) {
      throw new ApiError(400, "Invalid location. Expect { type: 'Point', coordinates: [lng, lat] }");
    }
    location = { type: "Point", coordinates: [Number(coords[0]), Number(coords[1])] };
  } else if (latitude !== undefined && longitude !== undefined) {
    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new ApiError(400, "Invalid coordinates");
    }
    location = { type: "Point", coordinates: [lon, lat] };
  } else {
    throw new ApiError(400, "Location is required. Provide GeoJSON location or latitude/longitude");
  }

  let avatarLocalPath;
  if (req.file && req.file.path) {
    avatarLocalPath = req.file.path;
  }
  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar localFilePath is required");
  }

    // uploaded avater and coverImage to cloudinary
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    // First check if avatar is successfully uploaded or not? if avatar is not successfully uploaded then give a error otherwise it will create an error in DB because avatar is mandatory to upload.
    if (!avatar) {
        throw new ApiError(400, "Avatar file is required")
    }

  // Create user document
  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    avatar: avatar.url,
    password,
    interests,
    location,
  });

  // Remove password before sending response
  const createdUser = await User.findById(user._id).select("-password");
  if (!createdUser) {
    throw new ApiError(500, "User registration failed");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, "User registered successfully", createdUser));
});

// 2️⃣ loginUser
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  const emailValid = typeof email === "string" && email.trim().length > 0;
  const passwordValid = typeof password === "string" && password.trim().length > 0;
  if (!emailValid || !passwordValid) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new ApiError(401, "Invalid credentials");
  }

  // Generate tokens via model methods if available (preferred style)
  const accessToken = user.generateAccessToken ? user.generateAccessToken() : null;
  const refreshToken = user.generateRefreshToken ? user.generateRefreshToken() : null;

  if (refreshToken) {
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });
  }

  const sanitizedUser = await User.findById(user._id).select("-password -refreshToken");

  const cookieOptions = getAuthCookieOptions();

  // Send token(s) + user info
  const payload = refreshToken
    ? { user: sanitizedUser, accessToken, refreshToken }
    : { user: sanitizedUser, token: accessToken };

  const response = res.status(200);
  if (accessToken) {
    response.cookie("accessToken", accessToken, cookieOptions);
  }
  if (refreshToken) {
    response.cookie("refreshToken", refreshToken, cookieOptions);
  }

  return response.json(new ApiResponse(200, "Logged in successfully", payload));
});

const logoutUser = asyncHandler(async (req, res) => {
  // we cant directly access the User here, because in cases above we were taking "{ email, fullName, username, password } = req.body" all these info from user on basis of what we were finding user in DB, but in "logoutUser" we dont ask user to enter all these details, so currently we dont have access to the user, so here we use Middleware.


  // why can i access "req.user" here because before comming to this functin we are running a "verifyJWT" middleware which is saving all the details of the user using "User" from mongoose to "req.user"

  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        // deleting refreshToken from Db
        refreshToken: undefined
      }
    },
    {
      // by passing "new: true" we say that when returning , return the new updated value.
      new: true
    }
  )

  const options = getAuthCookieOptions();

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, "User logged out successfully", {}))
})

// 3️⃣ getMyProfile
const getMyProfile = asyncHandler(async (req, res) => {
  const userId = await req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  const user = await User.findById(userId).select("-password -refreshToken");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return res.status(200).json(new ApiResponse(200, "Profile fetched", user));
});

// updating text data 
const updateAccountDetails = asyncHandler(async (req, res) => {
  // here the developers allow what data must be given access to the user to modify. Here i am allowing "fullName, email"
  // taking this data from frontend
  const { fullName, name, email } = req.body

  const resolvedName = typeof fullName === "string" && fullName.trim()
    ? fullName.trim()
    : (typeof name === "string" ? name.trim() : "")

  const resolvedEmail = typeof email === "string" ? email.trim().toLowerCase() : ""

  const { email: superAdminEmail } = getSuperAdminConfig();

  if (superAdminEmail && resolvedEmail === superAdminEmail && req.user?.role !== "superAdmin") {
    throw new ApiError(403, "This email is reserved");
  }

  // Keep super-admin identity fixed if configured
  if (req.user?.role === "superAdmin" && superAdminEmail && resolvedEmail !== superAdminEmail) {
    throw new ApiError(403, "Super admin email cannot be changed");
  }

  if (!resolvedName || !resolvedEmail) {
    throw new ApiError(400, "All fields are required")
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set:
      {
        name: resolvedName,
        email: resolvedEmail
      }
    },
    { new: true }
  ).select("-password")

  return res
    .status(200)
    .json(new ApiResponse(200, "Account details updated sucessfully", user))
})

// 5️⃣ updateTheme
const updateTheme = asyncHandler(async (req, res) => {
  const userId = await req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  const { theme, preferredTheme } = req.body || {};
  const resolved = String(preferredTheme || theme || "").toLowerCase();
  if (!resolved || !["light", "dark"].includes(resolved)) {
    throw new ApiError(400, "theme must be either 'light' or 'dark'");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { preferredTheme: resolved } },
    { new: true }
  ).select("-password -refreshToken");

  return res.status(200).json(new ApiResponse(200, "Theme updated", user));
});

// 4️⃣ updateLocation
const updateLocation = asyncHandler(async (req, res) => {
  const { latitude, longitude } = req.body || {};

  const lat = parseFloat(latitude);
  const lon = parseFloat(longitude);
  const latValid = Number.isFinite(lat);
  const lonValid = Number.isFinite(lon);
  if (!latValid || !lonValid) {
    throw new ApiError(400, "Valid latitude and longitude are required");
  }

  const userId = await req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  const updated = await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        location: {
          type: "Point",
          coordinates: [lon, lat],
        },
      },
    },
    { new: true }
  ).select("-password -refreshToken");

  return res
    .status(200)
    .json(new ApiResponse(200, "Location updated successfully", updated));
});

// when its used and by whome it is used? : if while using access token in the fronted the user gets "401 unauthorized error"(because if the session expired) then the frontend will call this function to get new access token using refresh token.
const refreshAccessToken = asyncHandler(async (req, res) => {
  // Prefer cookie; allow body fallback for manual testing
  const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken

  if (!incomingRefreshToken || typeof incomingRefreshToken !== 'string') {
    throw new ApiError(401, "Refresh token missing")
  }

  try {
    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)
    const user = await User.findById(decodedToken?._id)
    if (!user) {
      throw new ApiError(401, "Invalid refresh token (user not found)")
    }
    if (!user.refreshToken) {
      throw new ApiError(401, "No refresh session active")
    }
    if (incomingRefreshToken !== user?.refreshToken) {
      throw new ApiError(401, "Refresh token mismatch or reused")
    }

    // Issue new tokens
    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)

    // Persist new refresh token (rotation) - generateAccessAndRefreshTokens already saved it
    /*
    Previous (incorrect) cookie options:
    const cookieOptions = {
        httpOnly: true,
        secure: true,
        // "secure: process.env.NODE_ENV === 'production'" is given when deploying to production, its says that cookies can be sent over only on HTTPS requests.
        // secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    }
    */
    const cookieOptions = getAuthCookieOptions();

    return res
      .status(200)
      .cookie("accessToken", accessToken, cookieOptions)
      .cookie("refreshToken", refreshToken, cookieOptions)
      .json(
        new ApiResponse(200, "Access token refreshed successfully", {
          accessToken,
          refreshToken,
          newRefreshToken: refreshToken,
        })
      )
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token")
  }
})

// before running this function we will inject the "verifyJWT" middleware in the route section, so from their we will get the access of all the details of the user.
// this functionality will be used through settings page of user account, where user will provide old password and new password to change his password.
const changeCurrentPassword = asyncHandler(async (req, res) => {
  if (req.user?.role === "superAdmin") {
    throw new ApiError(403, "Super admin password cannot be changed via API");
  }

  // accessing old and new password from req.body
  const { oldPassword, newPassword } = req.body

  // getting access to all the details of the user, here we are not excluding password and refreshToken, so we have access to them as well.
  const user = await User.findById(req.user?._id)

  // comapiring oldPassword with password saved in DB
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

  if (!isPasswordCorrect) {
    throw new ApiError(400, "Invalid old password")
  }

  // updating Db's password field with newPassword.
  user.password = newPassword

  await user.save({ validateBeforeSave: false })

  return res
    .status(200)
    .json(new ApiResponse(200, "Password changed successfully", {}))

})

// this functionality will be used while logging in , if the user forgets there password the the frontend will create a "forgot password / reset password" button and call this controller through route.
const forgotPassword = asyncHandler(async (req, res) => {
  // accessing old and new password from req.body
  const { email, newPassword } = req.body || {}

  const resolvedEmail = typeof email === "string" ? email.trim().toLowerCase() : ""
  if (!resolvedEmail) {
    throw new ApiError(400, "Email is required")
  }

  const { email: superAdminEmail } = getSuperAdminConfig();
  if (superAdminEmail && resolvedEmail === superAdminEmail) {
    throw new ApiError(403, "Super admin password cannot be reset via this endpoint");
  }

  // Find user by email (simple flow)
  const user = await User.findOne({ email: resolvedEmail })

  if (!user) {
    throw new ApiError(404, "User does not exist")
  }

  if (typeof newPassword !== 'string') {
    throw new ApiError(400, "New password must be a string")
  }

  if (!newPassword.trim()) {
    throw new ApiError(400, "New password is required")
  }

  // updating Db's password field with newPassword.
  user.password = newPassword

  await user.save({ validateBeforeSave: false })


  return res
    .status(200)
    .json(new ApiResponse(200, "Password updated successfully", {}))

})

// updating files data: here, we have to use 2 middlewares: 
// 1. multer: to accept the files 
// 2. verifyJWT: only those users can modify files who are logged in
// we will inject these 2 middlewares while routing, here just write the controller

const updateUserAvatar = asyncHandler(async (req, res) => {
  // when we will inject multer middleware form their we will get access to files, so here we can use "req.files" and "req.file"
  // we will get the file path and store it in "avatarLocalPath"
  const avatarLocalPath = req.file?.path

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is missing")
  }
  // upload the file on "Cloudinary", after uploading, "Cloudinary" gives its url 
  const avatar = await uploadOnCloudinary(avatarLocalPath)

  if (!avatar.url) {
    throw new ApiError(500, "Error while uploading on Cloudinary")
  }

  // getting users old avatar files url for deleting it after updating it with new one.
  const fetchingUserDetails = await User.findById(req.user?._id);
  const oldAvatarUrlToBeDeleted = fetchingUserDetails?.avatar;

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set:
      {
        avatar: avatar.url
      }
    },
    {
      new: true
    }
  ).select("-password")

  // deleting old Avatar file
  if (oldAvatarUrlToBeDeleted) {
    await deleteFromCloudinary(oldAvatarUrlToBeDeleted);
  }


  return res
    .status(200)
    .json(
      new ApiResponse(200, "Avatar Image uploaded successfully", user)
    )
})

// OAuth callback handler - generates JWT tokens and redirects to frontend
const oauthCallback = asyncHandler(async (req, res) => {
  // req.user is set by Passport after successful OAuth
  const user = req.user;
  if (!user) {
    throw new ApiError(401, "OAuth authentication failed");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

  const cookieOptions = getAuthCookieOptions();

  // Determine frontend URL to redirect to
  const allowedOrigins = getAllowedOrigins();
  const frontendURL =
    process.env.FRONTEND_URL ||
    allowedOrigins.find((o) => o !== "*") ||
    (isProd ? "https://aroundu-psi.vercel.app" : "http://localhost:5173");

  // Redirect to frontend with tokens as query params (frontend will store them)
  const redirectUrl = new URL("/auth/callback", frontendURL);
  redirectUrl.searchParams.set("accessToken", accessToken);
  redirectUrl.searchParams.set("refreshToken", refreshToken);

  res
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .redirect(redirectUrl.toString());
});

export {
  registerUser,
  loginUser,
  logoutUser,
  getMyProfile,
  updateAccountDetails,
  updateTheme,
  updateLocation,
  refreshAccessToken,
  changeCurrentPassword,
  forgotPassword,
  updateUserAvatar,
  oauthCallback,
};
