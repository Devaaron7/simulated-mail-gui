# Simulated Mail GUI

A small React app that simulates a Google-style inbox using local JSON files as the message source. It includes an Express API that reads the `messages` folder and serves image attachments from `messages/attachments`.

## Run the app

Install dependencies:

```bash
npm install
```

Start the local API and React dev server:

```bash
npm run dev
```

Open the app at:

```text
http://127.0.0.1:5173
```

The API runs at:

```text
http://127.0.0.1:5174/api/messages
```

## Message files

Add one or more `.json` files to the `messages` folder. The server loads every JSON file in that folder when the inbox refreshes.

Each file can be either an array of email objects, or an object with an `emails` or `messages` array:

```json
{
  "emails": [
    {
      "id": "welcome-thread",
      "from": "maria.lopez@example.test",
      "to": "you@example.test",
      "subject": "Welcome to the simulated inbox",
      "body": "This message came from a local JSON file.",
      "date": "2026-04-24T09:30:00-04:00",
      "unread": true,
      "attachments": [
        {
          "name": "team-postcard.svg",
          "path": "team-postcard.svg",
          "type": "image/svg+xml"
        }
      ],
      "conversation": [
        {
          "from": "maria.lopez@example.test",
          "to": "you@example.test",
          "body": "Here is the first message in the thread.",
          "date": "2026-04-24T09:30:00-04:00"
        },
        {
          "from": "you@example.test",
          "to": "maria.lopez@example.test",
          "body": "Here is a reply from the inbox owner.",
          "date": "2026-04-24T09:42:00-04:00"
        }
      ]
    }
  ]
}
```

## Attachments

Put attachment files in:

```text
messages/attachments
```

Then reference them from JSON with `path`:

```json
{
  "attachments": [
    {
      "name": "photo.jpg",
      "path": "photo.jpg",
      "type": "image/jpeg"
    }
  ]
}
```

Image attachments are displayed inline in the message view. Non-image attachments show as file tiles.

## Useful scripts

```bash
npm run dev
npm run build
npm start
```

`npm run build` creates the production bundle in `dist`. `npm start` serves the production build and the message API together.
