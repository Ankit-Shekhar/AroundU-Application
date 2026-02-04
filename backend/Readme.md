# Backend file of AroundU Application.
# grpId : 6968a4aee4464df86c3d59c0

# NOTE: Never commit real JWTs or secrets here.

$env:ACCESS_TOKEN = "PASTE_ACCESS_TOKEN"
$env:GROUP_ID = "PASTE_GROUP_ID"
node scripts/socket-test.mjs

postId: PASTE_POST_ID

# their is a huge error in toggle-like controller: any user when add's a like it can be deleted by other users, so ultimately like-count stays either 0 or 1. -> DONE( RESOLVED )

# add scripts file in gitignore. -> DONE ( RESOLVED )

# i have to uncomment add avatar functionality from register controller.

# replace the countDocuments function from getLikeCount controller with aggregation pipelines.