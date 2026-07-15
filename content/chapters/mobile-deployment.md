---
title: "Mobile Play Store & OTA Deployment"
subtitle: "Configure Fastlane pipelines and Expo OTA update triggers"
description: "Instruct AI agents to set up Fastlane metadata files, capture device promotional screenshots, and build Over-the-Air deployment commands."
estimatedTime: "2-3 hours"
difficulty: Advanced
prerequisites:
  - "Chapters 21-23 completed"
learningObjectives:
  - "Configure Fastlane configurations for store deployments"
  - "Capture promotional store screenshots programmatically"
  - "Set up Over-the-Air (OTA) update commands"
  - "Manage build versions across test tracks"
keyConcepts:
  - "Fastlane Fastfile"
  - "Screen Capture (`android screen capture`)"
  - "Over-the-Air (OTA) Updates"
  - "Release Tracks (Alpha, Beta, Production)"
---

# Chapter 24: Mobile Play Store & OTA Deployment (CI/CD)

## Configure Fastlane pipelines and Expo OTA update triggers

---

### Learning Objectives
By the end of this chapter, you will be able to:
- Configure Fastlane configurations for store deployments
- Capture promotional store screenshots programmatically
- Set up Over-the-Air (OTA) update commands
- Manage build versions across test tracks

---

## 24.1 Over-The-Air (OTA) Updates

Over-the-Air (OTA) updates allow you to deploy Javascript and asset changes directly to user devices without submitting a new build to the App Store or Google Play. This is extremely powerful for fixing bugs quickly.

```
       ┌────────────────────────┐
       │   Developer Command    │ ──► Expo EAS Updates Server
       └────────────────────────┘                  │
                                                   ▼
                                         User Devices Download
                                         Javascript Bundle
```

### Deploying OTA Updates
Using Expo EAS:
```bash
eas update --branch production --message "Fix styling regression"
```

---

## 24.2 Automated Screenshot Capture

App stores require promotional screenshots for various screen sizes. You can automate this process using your **Mobile QA Agent** and the android screenshot command.

### Screenshot Command
```bash
android screen capture screenshot_login.png
```

#### Prompting Your AI Agent:
```
Open the app, navigate to the Dashboard tab, and take a screenshot named 'dashboard_preview.png' in the screenshots directory.
```

---

## 24.3 Fastlane CI/CD Integration

Fastlane automates building and releasing iOS and Android apps. Define a lanes structure inside your `Fastfile`:

```ruby
default_platform(:android)

platform :android do
  desc "Submit a new Beta Build"
  lane :beta do
    gradle(task: "clean assembleRelease")
    upload_to_play_store(track: 'beta', apk: 'app/build/outputs/apk/release/app-release.apk')
  end
end
```

---

## 🎯 Chapter 24 Exercises
1. Build an OTA updates command using EAS.
2. Trigger `android screen capture` on a running device and verify the screenshot output exists in the directory.
3. Configure a Fastlane `Fastfile` draft template for automate Play Store submissions.
