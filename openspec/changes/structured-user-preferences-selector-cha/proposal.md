# Proposal: Structured User Preferences Selector in Chat Composer

## Problem
End users have no UI controls to choose structured response preferences (style, language, format) when chatting.

## Solution
Add compact, persisted preference selectors (`Style`: Auto/Concise/Detailed/Executive, `Language`: Auto/EN/中文, `Format`: Auto/Bullets/Table/Steps) above/in the chat composer (`ChatArea.jsx`) and forward them in `streamChatQuery` (`services/api.js`) as `preferences`.
