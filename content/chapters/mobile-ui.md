---
title: "Prompting Mobile Native Interfaces"
subtitle: "Build touch-first views with haptics, safe-areas, and AsyncStorage"
description: "Instruct AI agents to generate notch-friendly layouts, manage device safe areas, write responsive touch handles, and persist user credentials using native storage hooks."
estimatedTime: "2-3 hours"
difficulty: Intermediate
prerequisites:
  - "Chapter 21 completed"
  - "Expo project running locally"
learningObjectives:
  - "Implement viewport and Notch adaptation using safe areas"
  - "Design touch-friendly gestures and micro-interactions"
  - "Implement persistent cache layers with AsyncStorage"
  - "Manage responsive viewport scaling across screens"
keyConcepts:
  - "Safe Area Provider & Viewport notch"
  - "Touch Handles & Gesture Recognizer"
  - "Local Key Storage (`AsyncStorage`)"
  - "Haptic Micro-feedback triggers"
---

# Chapter 22: Prompting Mobile Native Interfaces

## Build touch-first views with haptics, safe-areas, and AsyncStorage

---

### Learning Objectives
By the end of this chapter, you will be able to:
- Implement viewport and Notch adaptation using safe areas
- Design touch-friendly gestures and micro-interactions
- Implement persistent cache layers with AsyncStorage
- Manage responsive viewport scaling across screens

---

## 22.1 Viewport Adaptation & Safe Areas

Mobile devices have notches, rounded corners, and home indicator overlays. Unlike standard web layouts where content spans edge-to-edge, mobile elements must render within the safe limits of the screen.

```
      ┌──────────────────────────────────────────────┐
      │  [Notch / Camera]                            │ ◄── Safe Area Top Inset
      ├──────────────────────────────────────────────┤
      │                                              │
      │              NATIVE UI CONTENT               │
      │                                              │
      ├──────────────────────────────────────────────┤
      │  [Home Indicator Bar]                        │ ◄── Safe Area Bottom Inset
      └──────────────────────────────────────────────┘
```

When prompting your frontend agent, always inject safe-area parameters:
```
Always wrap main mobile screens in a <SafeAreaView> component from 'react-native-safe-area-context' to ensure elements do not overlap device hardware notches.
```

---

## 22.2 Touch Handles & Gestures

Unlike mouse pointers on web platforms, mobile interactions are touch-driven. Users expect target elements to have at least `44x44 dp` touch targets and visual feedback.

### Prompt Template for Custom Buttons:
```
Act as a Senior React Native Developer. Build a custom Button component using Pressable.
Requirements:
- Target touch area minimum 48x48 dp
- Add scale micro-animation on press (scale to 0.96)
- Trigger haptic feedback (Haptics.impactAsync) upon press
- Export proper TypeScript types
```

---

## 22.3 Persisting Data with AsyncStorage

For production-ready apps, users expect login sessions to persist offline. Introduce `AsyncStorage` to store tokens.

### React Native Storage Hook:
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useAuthToken = () => {
  const saveToken = async (token: string) => {
    await AsyncStorage.setItem('user_session_token', token);
  };

  const getToken = async () => {
    return await AsyncStorage.getItem('user_session_token');
  };

  return { saveToken, getToken };
};
```

---

## 🎯 Chapter 22 Exercises
1. Build a notch-friendly Login component with username/password validation.
2. Add haptic feedback to form submissions.
3. Verify offline login session retrieval by persisting a token using `AsyncStorage`.
