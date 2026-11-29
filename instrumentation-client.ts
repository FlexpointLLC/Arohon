import { initBotId } from 'botid/client/core';

// Vercel BotID (basic, free): proves the request came from a real browser on this site, so scripts can't vote or submit.
// Every path here must also call checkBotId() on the server, and the other way round.
initBotId({
  protect: [
    { path: '/api/challenge/vote', method: 'POST', advancedOptions: { checkLevel: 'basic' } },
    { path: '/api/challenge', method: 'POST', advancedOptions: { checkLevel: 'basic' } },
  ],
});
