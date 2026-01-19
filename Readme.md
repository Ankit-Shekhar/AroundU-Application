# Backend file of AroundU Application.
# grpId : 6968a4aee4464df86c3d59c0
# rohan access token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OTY4YTQwYWU0NDY0ZGY4NmMzZDU5YjYiLCJlbWFpbCI6InIubUBnbWFpbC5jb20iLCJpYXQiOjE3Njg2NjIyMzQsImV4cCI6MTc2ODY2NTIzNH0.nILCklEaKYiT94MqOiT3vJgYOpdrDHr23xUe44qS4vk

$env:ACCESS_TOKEN = "PASTE_ACCESS_TOKEN"
$env:GROUP_ID = "PASTE_GROUP_ID"
node scripts/socket-test.mjs

eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2OTY4YTNiZWU0NDY0ZGY4NmMzZDU5YjIiLCJlbWFpbCI6ImEuc0BnbWFpbC5jb20iLCJpYXQiOjE3Njg2NjM1NjgsImV4cCI6MTc2ODY2NjU2OH0.WSH1MPhBFT0YJMKwC9Cjewuzw1fcba80hte3OX82Rm4

postId: 696bae1cb0e66c593e30d5fe

# their is a huge error in toggle-like controller: any user when add's a like it can be deleted by other users, so ultimately like-count stays either 0 or 1. -> DONE( RESOLVED )

# add scripts file in gitignore. -> DONE ( RESOLVED )

# i have to uncomment add avatar functionality from register controller.

# replace the countDocuments function from getLikeCount controller with aggregation pipelines.

# create a middleware that access users longitude and latitude and we will inject that middleware before 
/get-nearyby-groups route to only suggest groups near user location.
 -> first i will take lat,long from user while registering or login(any one which user is presenty doing) and store them as cookies.
 -> second i will access those lat,long in getNearbyGroups controller by "req.user.latitude" and "req.user.longitude"
 -> by this we will reduce the complexity of data sent oven Querry.