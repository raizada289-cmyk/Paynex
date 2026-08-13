# Firebase Storage CORS Configuration

## The Problem
Firebase Storage blocks uploads from your domain due to CORS policy.

## Solution
You need to configure CORS on your Firebase Storage bucket.

### Step 1: Install Google Cloud SDK
If not already installed:
```bash
# Mac
brew install google-cloud-sdk

# Windows (download from)
https://cloud.google.com/sdk/docs/install

# Linux
curl https://sdk.cloud.google.com | bash
```

### Step 2: Login to Google Cloud
```bash
gcloud auth login
```

### Step 3: Set your project
```bash
gcloud config set project paynex-b6610
```

### Step 4: Apply CORS configuration
```bash
gsutil cors set firebase-cors.json gs://paynex-b6610.appspot.com
```

### Step 5: Verify CORS is set
```bash
gsutil cors get gs://paynex-b6610.appspot.com
```

## Alternative: Firebase Console Method

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project (paynex-b6610)
3. Go to Storage
4. Click on Rules tab
5. Go to Google Cloud Console (link at bottom)
6. Navigate to Cloud Storage > Buckets
7. Click on your bucket
8. Go to "CORS configuration" 
9. Add the following JSON:

```json
[
  {
    "origin": [
      "https://paynex-sync-start.preview.emergentagent.com",
      "https://paynex-sync-start.preview.emergentagent.com",
      "http://localhost:3000"
    ],
    "method": ["GET", "POST", "PUT", "DELETE", "HEAD"],
    "maxAgeSeconds": 3600,
    "responseHeader": [
      "Content-Type",
      "Access-Control-Allow-Origin",
      "x-goog-resumable"
    ]
  }
]
```

## Storage Rules
Also ensure your Firebase Storage rules allow writes:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /deposits/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Or for testing (NOT for production):
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

## After Configuration
The upload should work without CORS errors. Check browser console for success logs:
- "Step 1: Uploading file..."
- "Upload done: deposits/..."
- "URL received: https://..."
- "Saved successfully! Doc ID: ..."
