# Next.js Chat App with Socket.io

A real-time chat application built with Next.js, React, TypeScript, Tailwind CSS, and Socket.io. This is a modernized version of your original Socket.io chat app.

##  Features

- **Real-time messaging** with Socket.io
- **Modern React components** with hooks
- **TypeScript support** for better development experience
- **Responsive design** with Tailwind CSS
- **Beautiful UI** matching your original design
- **Auto-scroll** to latest messages
- **Connection status indicator**
- **Message validation** and error handling

##  Project Structure

```
nextjs-chat/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Main page (chat app)
│   │   └── globals.css         # Global styles
│   └── components/
│       └── ChatApp.tsx         # Main chat component
├── server.ts                   # Custom server with Socket.io
├── package.json               # Dependencies and scripts
└── tsconfig.json              # TypeScript configuration
```

##  Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install tsx globally (if not already installed):**
   ```bash
   npm install -g tsx
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   # or
   tsx server.ts
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

##  How It Works

### Frontend (React + Next.js)
- `ChatApp.tsx` component handles the chat interface
- Uses `socket.io-client` to connect to the server
- React hooks manage state (messages, connection status, input)
- Tailwind CSS provides responsive styling

### Backend (Custom Next.js Server)
- `server.ts` creates a custom HTTP server
- Integrates Next.js with Socket.io
- Handles real-time message broadcasting
- Same Socket.io logic as your original Express server

### Key Differences from Original App

| Original | Next.js Version |
|----------|----------------|
| Express.js server | Custom Next.js server |
| Vanilla HTML/CSS/JS | React components with hooks |
| Static CSS | Tailwind CSS |
| No TypeScript | Full TypeScript support |
| Basic styling | Modern, responsive design |

##  Styling

The app maintains your original design aesthetic:
- Purple gradient background
- Alternating message bubbles (left/right)
- Same color scheme and fonts
- Added modern touches with Tailwind CSS

##  Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

##  Socket.io Events

- `connection` - New user joins
- `chat message` - Send/receive messages
- `disconnect` - User leaves

##  Usage

1. Open the app in multiple browser tabs/windows
2. Type messages in the input field
3. Press Enter or click the send button
4. See messages appear in real-time across all connected clients
5. Connection status is displayed at the top

##  Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm run start
```

##  Dependencies

### Main Dependencies
- `next` - React framework
- `react` & `react-dom` - React libraries
- `socket.io` - Socket.io server
- `socket.io-client` - Socket.io client

### Dev Dependencies
- `typescript` - TypeScript support
- `@types/*` - Type definitions
- `tailwindcss` - CSS framework
- `eslint` - Code linting
- `tsx` - TypeScript execution

##  Customization

You can easily customize:
- **Colors**: Edit Tailwind classes in `ChatApp.tsx`
- **Layout**: Modify the component structure
- **Features**: Add user names, timestamps, rooms, etc.
- **Styling**: Update Tailwind configuration

