# Local programs and ChatGPT limits

Open the agent workshop and try **Scorekeeper**. Tap the two team buttons, edit a name, then close the app and reopen it. A score and the history used by Undo round are saved with that tool. You can also ask ChatGPT for a tool, review it, install it and revise it later. Export all includes input values and program history. Keep exported data private.

A program block has a key, initial values and a view. Each control updates its own local store. This example adds two to the counter and appends the updated value to the chart.

```json
{"title":"Counter","place":"home","blocks":[
  {"type":"program","key":"tracker","init":{"count":0,"history":[]},
   "view":[
     {"type":"heading","text":["cat","Total ","$count"]},
     {"type":"button","label":"Add two","steps":[
       {"count":["+","$count",2]},
       {"history":["append","$history","$count"]}
     ]},
     {"type":"bars","label":"History","values":"$history"}
   ]}
]}
```

A button can use a single simultaneous set or an ordered array of steps. For bounded iteration use repeat and optionally until. A step may use $step. A group can switch screens with a show expression. An each view binds $index and $item. All state values are plain JSON. Program expressions can use named numeric app metrics. Native actions remain in the app's own supported action list. Programs cannot load external code or invoke arbitrary Android APIs.

## Using credits

For eligible personal accounts, open ChatGPT Settings → Usage. Review auto-purchase settings, the available balance and the setting allowing apps to use credits. For each app that should use credits, set its weekly limit to 100% and save. The permission applies across eligible apps at 100%. The app cannot grant this permission itself. You can return to the workshop after checking settings and retry a request manually. Model requests may use paid credits. No automatic retries or credit purchases are made by this app.

[OpenAI instructions](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites)
