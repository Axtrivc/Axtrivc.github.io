const FOOTBALL = 'football-daily.yml';
const GITHUB = 'github-daily.yml';

function beijingDate(scheduledTime, daysAgo = 0) {
  return new Date(scheduledTime + (8 - daysAgo * 24) * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export default {
  async scheduled(controller, env) {
    const { cron, scheduledTime } = controller;
    let workflow;
    let inputs;
    switch (cron) {
      case '20 22 * * *':
        workflow = FOOTBALL;
        inputs = { edition: 'morning', date: beijingDate(scheduledTime) };
        break;
      case '15 10 * * *':
        workflow = FOOTBALL;
        inputs = { edition: 'evening', date: beijingDate(scheduledTime) };
        break;
      case '10 16 * * *':
        workflow = GITHUB;
        inputs = { date: beijingDate(scheduledTime, 1) };
        break;
      default:
        throw new Error('Unknown Cron Trigger: ' + cron);
    }
    if (!env.GH_TOKEN) throw new Error('GH_TOKEN is missing');

    const endpoint = 'https://api.github.com/repos/Axtrivc/Axtrivc.github.io/actions/workflows/';
    const response = await fetch(endpoint + workflow + '/dispatches', {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer ' + env.GH_TOKEN,
        'Content-Type': 'application/json',
        'User-Agent': 'axtrivc-daily-dispatch',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      body: JSON.stringify({ ref: 'main', inputs }),
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error(workflow + ' dispatch returned HTTP ' + response.status);
    console.log('Dispatched', workflow, inputs.date, inputs.edition || '');
  }
};
