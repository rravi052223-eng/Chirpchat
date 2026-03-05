# Multi-User Chat App

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Username entry screen shown before the chat (no passwords, just a name)
- Shared chat room visible to all users
- Persistent messages stored on the backend (survive page refresh)
- AI bot that auto-replies to messages using smart predefined contextual responses
- Message display with sender name, timestamp, and styled bubbles (user = blue, bot = gray, system = green)
- Animated message entry using framer-motion

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend (Motoko):
   - Store messages as a list of records: { id, sender, text, timestamp }
   - postMessage(username: Text, text: Text): returns the new message plus a bot reply
   - getMessages(): returns all messages in order
   - Bot logic: keyword-based contextual replies (greetings, questions, fallback)

2. Frontend (React):
   - Username entry screen: simple input + "Enter Chat" button
   - Chat view: scrollable message list, input bar, send button
   - Poll for new messages every 2-3 seconds to simulate real-time
   - Animate each message bubble in with framer-motion
   - Differentiate bubbles by sender type (user, bot, system)
