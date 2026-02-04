import React, { useMemo, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { userService } from "../../services/user.service";
import FilePickerButton from "../../components/common/FilePickerButton";

export default function Profile() {
	const { user, refreshMe, logout } = useAuth();

	const initialName = useMemo(() => user?.fullName || user?.name || "", [user]);
	const initialEmail = useMemo(() => user?.email || "", [user]);

	const [fullName, setFullName] = useState(initialName);
	const [email, setEmail] = useState(initialEmail);

	const [oldPassword, setOldPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");

	const [avatarFile, setAvatarFile] = useState(null);

	const [savingAccount, setSavingAccount] = useState(false);
	const [savingPassword, setSavingPassword] = useState(false);
	const [savingAvatar, setSavingAvatar] = useState(false);

	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	function resetBanners() {
		setError("");
		setSuccess("");
	}

	async function onSaveAccount(e) {
		e.preventDefault();
		resetBanners();
		setSavingAccount(true);
		try {
			await userService.updateAccountDetails({ fullName, email });
			await refreshMe?.();
			setSuccess("Account details updated.");
		} catch (err) {
			setError(err?.response?.data?.message || "Failed to update account details");
		} finally {
			setSavingAccount(false);
		}
	}

	async function onChangePassword(e) {
		e.preventDefault();
		resetBanners();
		setSavingPassword(true);
		try {
			await userService.updatePassword({ oldPassword, newPassword });
			setOldPassword("");
			setNewPassword("");
			setSuccess("Password changed successfully.");
		} catch (err) {
			setError(err?.response?.data?.message || "Failed to change password");
		} finally {
			setSavingPassword(false);
		}
	}

	async function onUpdateAvatar(e) {
		e.preventDefault();
		resetBanners();
		if (!avatarFile) {
			setError("Please choose an image file.");
			return;
		}
		setSavingAvatar(true);
		try {
			await userService.updateAvatar(avatarFile);
			await refreshMe?.();
			setAvatarFile(null);
			setSuccess("Avatar updated.");
		} catch (err) {
			setError(err?.response?.data?.message || "Failed to update avatar");
		} finally {
			setSavingAvatar(false);
		}
	}

	return (
		<div className="min-h-screen bg-slate-50 flex justify-center px-4 pt-10 pb-16">
			<div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-lg sm:p-8">
				<div className="flex items-start justify-between gap-4">
					<div>
						<h2 className="text-2xl font-bold text-slate-900">Profile & Settings</h2>
						<p className="mt-1 text-sm text-slate-600">
							Manage your account, password, and avatar.
						</p>
					</div>
					<button
						className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 transition"
						type="button"
						onClick={logout}
					>
						Logout
					</button>
				</div>

				{(error || success) && (
					<div
						className={`mt-4 rounded-lg px-4 py-3 text-sm ${
							error ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800"
						}`}
					>
						{error || success}
					</div>
				)}

				<div className="mt-6 grid gap-6">
					{/* Account */}
					<section className="rounded-xl border border-slate-200 p-5">
						<h3 className="text-lg font-semibold text-slate-900">Account details</h3>
						<p className="mt-1 text-sm text-slate-600">
							Updates backend route: <span className="font-mono">/users/update-account-details</span>
						</p>

						<form onSubmit={onSaveAccount} className="mt-4 grid gap-4">
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<div>
									<label className="block text-sm font-semibold text-slate-700">Full name</label>
									<input
										className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
										value={fullName}
										onChange={(e) => setFullName(e.target.value)}
										type="text"
										placeholder="Your name"
										required
									/>
								</div>
								<div>
									<label className="block text-sm font-semibold text-slate-700">Email</label>
									<input
										className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
										value={email}
										onChange={(e) => setEmail(e.target.value)}
										type="email"
										placeholder="you@example.com"
										required
									/>
								</div>
							</div>

							<div className="flex justify-end">
								<button
									className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
									disabled={savingAccount}
									type="submit"
								>
									{savingAccount ? "Saving…" : "Save"}
								</button>
							</div>
						</form>
					</section>

					{/* Avatar */}
					<section className="rounded-xl border border-slate-200 p-5">
						<h3 className="text-lg font-semibold text-slate-900">Avatar</h3>
						<div className="mt-3 flex items-center gap-4">
							{user?.avatar ? (
								<img
									src={user.avatar}
									alt="avatar"
									className="h-14 w-14 rounded-full object-cover border"
								/>
							) : (
								<div className="h-14 w-14 rounded-full bg-slate-200" />
							)}
							<div className="text-sm text-slate-600">
								Upload a new avatar image.
							</div>
						</div>

						<form onSubmit={onUpdateAvatar} className="mt-4 grid gap-3">
							<FilePickerButton
								accept="image/*"
								onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
								className="self-start"
							/>
							<div className="flex justify-end">
								<button
									className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
									disabled={savingAvatar}
									type="submit"
								>
									{savingAvatar ? "Uploading…" : "Update avatar"}
								</button>
							</div>
						</form>
					</section>

					{/* Password */}
					<section className="rounded-xl border border-slate-200 p-5">
						<h3 className="text-lg font-semibold text-slate-900">Password</h3>
						<p className="mt-1 text-sm text-slate-600">
							Change your password (requires your current password).
						</p>

						<form onSubmit={onChangePassword} className="mt-4 grid gap-4">
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
								<div>
									<label className="block text-sm font-semibold text-slate-700">Old password</label>
									<input
										className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
										value={oldPassword}
										onChange={(e) => setOldPassword(e.target.value)}
										type="password"
										required
									/>
								</div>
								<div>
									<label className="block text-sm font-semibold text-slate-700">New password</label>
									<input
										className="mt-2 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base focus:border-blue-500 focus:ring-blue-500"
										value={newPassword}
										onChange={(e) => setNewPassword(e.target.value)}
										type="password"
										required
									/>
								</div>
							</div>

							<div className="flex justify-end">
								<button
									className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
									disabled={savingPassword}
									type="submit"
								>
									{savingPassword ? "Updating…" : "Change password"}
								</button>
							</div>
						</form>
					</section>
				</div>
			</div>
		</div>
	);
}
