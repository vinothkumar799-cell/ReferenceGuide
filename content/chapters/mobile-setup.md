---
title: "Cross-Platform Mobile Setup"
subtitle: "Configure Expo, React Native, and Android CLI automatically"
description: "Set up your mobile development environment using AI scripts. Manage SDK platforms, Android CLI environments, and virtual device configurations using terminal command patterns."
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - "Chapters 1-3 completed"
  - "Node.js 18+ and npm installed"
learningObjectives:
  - "Configure Expo and React Native CLI variables"
  - "Perform automated audits on Android build SDK paths"
  - "Install Android platforms and APIs using command prompts"
  - "Launch Virtual Devices (AVD) from command utilities"
keyConcepts:
  - "Expo Framework & React Native CLI"
  - "Android CLI Toolchain"
  - "Android SDK Management (`android sdk`)"
  - "Virtual Device Configuration (`android emulator`)"
---

# Chapter 21: Cross-Platform Mobile Setup (Expo/RN)

## Configure Expo, React Native, and Android CLI automatically

---

### Learning Objectives
By the end of this chapter, you will be able to:
- Configure Expo and React Native CLI variables
- Perform automated audits on Android build SDK paths
- Install Android platforms and APIs using command prompts
- Launch Virtual Devices (AVD) from command utilities

---

## 21.1 Introduction to AI-Assisted Mobile Development

Mobile application development introduces environmental variables and platform configurations that differ from web systems. Instead of configuring these packages manually, you can instruct your **Mobile Architect Agent** to orchestrate the environment setups using command lines.

```
                  ┌──────────────────────────────────────────────┐
                  │            MOBILE ENVIRONMENT SETUP          │
                  └──────────────────────┬───────────────────────┘
                                         ▼
                 Check local SDK settings using 'android info'
                                         │
                                         ▼
                Install target platform using 'android sdk install'
                                         │
                                         ▼
                  Scaffold Expo structure: 'npx create-expo-app'
```

---

## 21.2 Checking Local SDK Settings

Before installing platform tools, run environment audits to check your current Android SDK configuration. 

### Terminal Audit Command
Run the info command to inspect SDK locations:
```bash
android info
```

#### Typical Output:
```
Android CLI Info:
- SDK Location: C:\Users\Username\AppData\Local\Android\Sdk
- CLI Version: 1.2.4
- Active Platforms: platforms/android-33, platforms/android-34
```

---

## 21.3 Installing SDK Packages via AI Agent

If a target Android API package is missing, you can prompt your agent to install the specific API level using the command tool.

### Command Format
```bash
android sdk install platforms/android-34
```

#### Prompting Your AI Agent:
```
Audit my local Android CLI environment. If Android SDK 34 is not installed, install it using the sdk command, then update CLI packages to ensure build parity.
```

---

## 21.4 Scaffolding the Expo Project

Expo simplifies React Native development by managing native code folders. Scaffold a new project using:

```bash
npx create-expo-app@latest my-mobile-app --template blank
```

Instruct your agent to write standard scripts for launching the app and verifying dependencies.

---

## 🎯 Chapter 21 Exercises
1. Run `android info` and note your SDK path.
2. Install `platforms/android-34` and verify installation status using `android sdk list`.
3. Scaffold a blank Expo app named `prompt-tracker-mobile` and verify it runs on your local workstation.
