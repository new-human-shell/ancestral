/* Offline field guide. Pair each paragraph with its Grug reading so a
   language switch can keep the exact same place in either edition. */
'use strict';
window.FarmCloudflareBook=()=>({
  guide:[
    {
      title:['One carrot, two phones','Who gets the last carrot?'],
      body:[
        ['Luna and Mei pick the last carrot at the same instant. Both phones show a carrot. Who gets to keep it?',
         'Luna and Mei tap the last carrot at the same time. Both phones say they picked it. How did one carrot turn into two?'],
        ['On one Linux box, keep the garden in SQLite. Let each player try the same change. Award the carrot only to the player whose statement actually changed a row.',
         'Keep the garden in one SQLite file on a Linux computer. Tell it to pick the carrot only if it’s still there. Give it to the player who changed the row.'],
        ['<pre>UPDATE garden SET carrots = 0\nWHERE plot = 7 AND carrots = 1</pre>'],
        ['Now give each phone its own copy of the garden and try that perfectly good statement again.',
         'Now try the same code with a copy of the garden on each phone. Tap both buttons below and count the carrots.'],
        ['<div data-cf-race></div>'],
        ['The crucial invention is a way to give a piece of the world a name and route every decision about it to one place. You can still let a thousand other gardens run independently.',
         'Give each garden a name. Send everyone who taps that garden to the same place to check what’s left. Other gardens can keep working on their own.'],
        ['Cloudflare calls that named coordinator a <strong>Durable Object</strong>. Its private storage can survive a restart. Its variables can disappear. The conditional update still matters. If you record an inventory too, change both records in one transaction.',
         'Cloudflare calls that place a <strong>Durable Object</strong>. After a restart, it still has the garden it saved to disk. It can lose anything it kept only in memory. Check the row before picking. If it also keeps the bag, take the carrot and put it in the bag in one transaction. That way, both changes stick or neither does.'],
        ['Already running one server with one database? You solved this with one SQL statement. Keep it. The extra machinery earns its keep when you want someone else to locate, start and reconnect those keepers.',
         'One computer and one database already do this job. Keep them if they work for you. The service helps when you want someone else to start the right garden and connect players to it.'],
        ['<button type="button" data-cf-index>Look up a term or a problem</button>', '<button type="button" data-cf-index>Look up a word or a problem</button>']
      ],ids:[19,16,20]
    },
    {
      title:['1. Serve a file or run code?','1. Does everyone get the same thing?'],
      body:[
        ['Everyone gets the same drawing of a carrot. Everyone gets a different inventory. Can the server do less work on the first request?',
         'Everyone sees the same picture of a carrot. Each player has a different bag. Which one needs a program to decide what to send?'],
        ['Tell nginx to read <code>/var/www/carrot.png</code>. Send <code>/bag</code> to a program that checks the player and reads their inventory.',
         'Let nginx send the file <code>/var/www/carrot.png</code>. For <code>/bag</code>, run a program that checks who’s asking and looks inside that player’s bag.'],
        ['Now imagine renting only the interesting part of that machine. Give the host a directory and a function. Let it accept connections and hand you a request only when a file alone cannot answer it.',
         'Give the host a folder and a function. The host answers the phone, so to speak. If it finds the public file, it sends it. If it needs your code to answer, it calls your function.'],
        ['<pre>fetch(request, env) {\n  return readBag(request, env.DB)\n}</pre>'],
        ['That directory is <strong>Workers Static Assets</strong>. The function is a <strong>Worker</strong> entry point. <code>readBag</code> is your code. The host hands it a database handle through a <strong>binding</strong> named DB. A plain setting like a town name can be a <code>vars</code> value.',
         'Cloudflare calls the files <strong>Workers Static Assets</strong>. A <strong>Worker</strong> runs the function. You write <code>readBag</code>. A <strong>binding</strong> called DB lets it use your database. For a simple setting like the town name, use <code>vars</code>.'],
        ['Two requests can reach different copies of the function. Would an inventory stored in a global variable survive that trip?',
         'A different copy of the program might get the next request. Can it see the bag if you left it in a variable in the first copy?']
      ],ids:[0,1,2,3,4,5,6,7,24,25]
    },
    {
      title:['2. What must survive?','2. What do we need to save?'],
      body:[
        ['Mark records a riff. A week later you want all his takes in date order. Which part of that request should have to read ten gigabytes of audio?',
         'Mark recorded the same guitar riff 40 times. How can you find yesterday’s take without opening all 40 files?'],
        ['On Linux, save each recording under a unique filename. Put the filename, musician and time in an SQLite table. Sort the rows, then open only the take Mark taps.',
         'Save each recording in a file. Put its name, the player and the time in a SQLite row. Sort the rows by date and open just the file you want.'],
        ['Give another machine the same two powers. It needs to fetch bytes by name and answer questions about rows. It can do both without mounting your disk.',
         'A second computer needs two things. It has to find recordings by name and look up rows by date. It can do both without sharing the whole disk.'],
        ['<strong>R2</strong> holds named objects. <strong>D1</strong> runs SQL over rows. You could keep the object key in a D1 column. If the upload succeeds but the row insert fails, decide how you will find the orphan.',
         '<strong>R2</strong> keeps files under names you choose. <strong>D1</strong> answers questions you write in SQL. Save the recording’s name in a row. If the file saves but the row doesn’t, how will you find that file later?'],
        ['Suppose the song list is public and changes weekly. Keeping a nearby copy starts to make sense. <strong>KV</strong> caches values by key. The <strong>Cache API</strong> stores HTTP responses locally. Would you trust yesterday’s list of unpicked carrots?',
         'A public song list changes once a week. Keep copies near listeners. <strong>KV</strong> looks up a value by name. The <strong>Cache API</strong> stores a whole web reply nearby. An old song list can wait. An old carrot count can give away the same carrot twice.']
      ],ids:[11,12,13,14,15,17,18]
    },
    {
      title:['3. How can Mei see you walk?','3. How does Mei know you moved?'],
      body:[
        ['Move one square. How does Mei’s phone find out? It could keep asking “Did Jason move?” It would need to keep asking while you stand perfectly still.',
         'You take a step. How does Mei’s phone find out? It could keep asking “Did you move?” all night, even while you sleep.'],
        ['On Linux, leave a connection open for each player. Call <code>epoll_wait()</code> to sleep until a socket has something to say. When a position arrives, send it to the other players who can see it.',
         'Keep one connection open for each player. On Linux, <code>epoll_wait()</code> lets the program wait until something happens. When you step, it tells the players nearby.'],
        ['Now spread those connections across many machines. If your socket is in one process and Mei’s in another, an array of local sockets is suddenly half a room. Give the room a name and bring both ends together.',
         'Now your phone talks to one computer and Mei’s talks to another. Each sees only one player. Give the room a name and send both phones to that room.'],
        ['In Ancestral the <strong>Worker</strong> picks the room. In the family case its lookup reduces to this line.',
         'In Ancestral, a <strong>Worker</strong> picks a room for your family. Here’s the important line.'],
        ['<pre>env.ANCESTRAL_PORCH\n  .getByName("family:v1")\n  .fetch(request)</pre>'],
        ['The result of <code>getByName</code> is a handle to one <strong>Durable Object</strong>. A <strong>WebSocket</strong> gives each phone a two-way connection to it. Knowing the room’s name still leaves you outside. The game checks membership and issues a short-lived ticket.',
         '<code>getByName</code> finds the room’s <strong>Durable Object</strong>. A <strong>WebSocket</strong> lets each phone send and receive messages. Anyone could guess the room’s name, so the game checks who you are and gives you a ticket that expires soon.'],
        ['<div data-cf-diagram></div>'],
        ['The motion channel checks the place, game day and access before forwarding a position. It can skip stale steps. Your phone smooths the movement between updates. Saving a family idea is a different operation that writes to persistent storage.',
         'The room checks who’s allowed to see you on this day and in this place. It sends them your step. If a step gets lost, the next one helps the phone fill in the walk. A family idea is different. Save that one to disk.'],
        ['If the socket drops, the game can fall back to ordinary requests. The motion relay uses <code>accept()</code>. Hibernating idle connections would require a different API and a way to rebuild the room’s in-memory state.',
         'When a connection breaks, the phone tries again. Ancestral uses <code>accept()</code>. To let the room sleep while the connections stay open, use the hibernation API and save enough to rebuild the room when it wakes up.']
      ],ids:[21,22,23]
    },
    {
      title:['4. The recording outlives the request','4. Can Mark put his phone away?'],
      body:[
        ['Mark uploads a take, then puts his phone in his pocket. The server needs a minute to transcribe it. What needs to happen before you can honestly say “received”?',
         'Mark sends a song. Turning it into sheet music takes a minute. How soon can you tell him you’ve got it?'],
        ['Save the audio. Write its ID to a spool directory. A daemon claims one file at a time, makes the score and records the result. You can acknowledge the upload as soon as both the audio and the job are safe.',
         'Save the sound file and put a job file in a waiting folder. Once both are safe, tell Mark he can go. A program running in the background picks up the job and writes the notes.'],
        ['What if the daemon finishes the score and dies before crossing the job off the list? Trying twice beats losing the song, provided both tries write the same score under the same ID.',
         'Suppose the program finishes and crashes before it marks the job done. When it tries again, use the same song ID to write the same score. Mark still gets one copy.'],
        ['<strong>Queues</strong> provides that persistent job list and delivery retries. <strong>R2 event notifications</strong> can put the job there when a file arrives. A <strong>Workflow</strong> earns its keep if the next step must wait three days for Mark to approve a correction.',
         '<strong>Queues</strong> keeps the list of jobs and can try again. <strong>R2 event notifications</strong> can add a job when a song arrives. If Mark takes three days to fix a note, <strong>Workflows</strong> remembers where you stopped.']
      ],ids:[28,29,30,31,32,33,34,35,36]
    },
    {
      title:['5. Who answers the door?','5. Can a friend hear a song at your house?'],
      body:[
        ['A friend wants a song from a machine in your house. First they need an address. Then a request has to get through the router. Then somebody has to check whether the friend can have the song.',
         'A friend wants a song on your home computer. How do they find it? How do they reach it? How do you decide whether to let them listen?'],
        ['You might publish a DNS record, put nginx on a public server and run <code>ssh -R</code> from home to forward a port back to your machine. Put a login check in front of that port.',
         'Put the address in DNS. Let nginx take requests. Your home computer can call out with <code>ssh -R</code> so requests can come back through that connection. Check who’s asking before you send the song.'],
        ['Could the same public network that answers the name also receive the request, check the visitor and forward it along a connection you opened from inside?',
         'What if the service that helps your friend find you could also check their name and pass the request along?'],
        ['A <strong>proxied DNS record</strong> sends web traffic to Cloudflare. <strong>Access</strong> checks identity against a policy. <strong>Tunnel</strong> connects back through <code>cloudflared</code> running at home. Put the laptop to sleep and the song is still gone.',
         '<strong>Proxied DNS</strong> sends your friend to Cloudflare. <strong>Access</strong> checks who they are. A <strong>Tunnel</strong> carries the request down a connection that <code>cloudflared</code> opened from home.'],
        ['Want the laptop to stay off? Move the song and the code that checks permission. No amount of forwarding can make a sleeping machine answer.',
         'If your laptop is asleep, the song is out of reach. To leave it off, move both the song and the check for who can listen to a computer that stays on.']
      ],ids:[53,54,55,56,57,58,59,60,61,62,63,26,27,64]
    },
    {
      title:['6. Who should hear you?','6. Who can hear you in the kitchen?'],
      body:[
        ['Four people are in the kitchen. You speak once. If your phone sends a separate copy to each listener, how many audio streams must it upload? Now add twelve guests.',
         'Four people are in the kitchen. You say hi. Your phone sends three copies of your voice. Twelve more people walk in. Now your phone has to send fifteen copies.'],
        ['On Linux, put a media relay beside the game server. Send your audio once. The relay copies packets only to the listeners the game puts in earshot.',
         'Run a program on Linux that passes sound along. Your phone sends one copy. The program sends a copy to each person close enough to hear you.'],
        ['Separate two decisions. The room knows who can hear you. A machine that handles audio efficiently can deliver those copies without understanding where the kitchen is.',
         'The room already knows who’s in the kitchen. Why teach the sound program the floor plan? Just give it a list of listeners.'],
        ['That second job is a <strong>Realtime SFU</strong>, a selective forwarding unit. For proximity chat in Ancestral, the room could authorize listeners and update subscriptions when a player walks outside. This is a design you could add to the game.',
         'A <strong>Realtime SFU</strong>, short for selective forwarding unit, sends sound to the people on that list. Ancestral could use it for voice chat. When someone leaves the kitchen, the room takes them off the list.']
      ],ids:[37,38,39,40,41,42,43,44,45,46,47,48,49,50]
    },
    {
      title:['7. Did the new code go live?','7. Which version are people playing?'],
      body:[
        ['You finish build B before build A. A was started first. If both jobs publish the instant they finish, which one ends up live?',
         'You start building A, then B. B finishes first. If each build goes live as soon as it finishes, A quietly replaces B.'],
        ['On Linux, write each build to its own directory. When you are ready, switch a single <code>current</code> symlink. Under a lock, check that the build still belongs to the intended commit before switching.',
         'Put each build in its own folder. Use one link called <code>current</code>. Take a lock so only one build can change it at a time. Check which commit should be live before you move the link.'],
        ['Saving an immutable build and directing traffic to it are different jobs. Once you separate them, you can test B, send it five percent of requests, then switch back without rebuilding A.',
         'You can make B before sending anyone to it. Try it with about five out of every hundred visits. If something goes wrong, send everyone back to A.'],
        ['The saved build is a <strong>Worker version</strong>. A <strong>deployment</strong> assigns traffic. The person or program promoting a version still has to guard against stale builds. A <strong>rollback</strong> changes the code serving requests. It leaves the database writes behind.',
         'A <strong>Worker version</strong> is like a folder. A <strong>deployment</strong> decides which version gets each visit. You still need the check that stops A from taking over. A <strong>rollback</strong> sends people back to old code. Changes B made to the database stay there.'],
        ['Make a request that reports the running commit. Compare that answer with the intended build and the traffic split. A green build tells you only that the build finished successfully.',
         'Ask the live app which commit it’s running and compare that with the one you meant to ship. A green check only tells you the build worked.']
      ],ids:[65,66,67,68,69,70,71,72,73,74,75,76,77,78]
    },
    {
      title:['8. Can I run my old program?','8. Can I keep using FFmpeg?'],
      body:[
        ['You have a perfectly good script that shells out to FFmpeg. Must you rewrite it to get it off your laptop?',
         'Your FFmpeg script already works. Can you run it somewhere else and turn off your laptop?'],
        ['On Linux your program starts a child process, passes it filenames and waits for an exit status. Loading the same JavaScript somewhere else was the easy part. Who supplies the process, executable and files?',
         'On Linux you start another program, give it file names and wait for it to finish. A host that runs JavaScript may have no way to start FFmpeg or find those files.'],
        ['If you only need a parser, compile the parser into a library the host can call. If the script needs a whole Linux environment, package the binaries and dependencies with it. Save the finished audio outside that environment.',
         'If you only need to read part of a file, you might bring a small library. If you need all of Linux, pack the program and the tools it uses together. Save the result somewhere that lasts.'],
        ['A <strong>Worker</strong> can call <strong>WebAssembly</strong>. Its virtual filesystem can provide per-request scratch space. For your existing native FFmpeg program, <strong>Containers</strong> can supply Linux. Local disk is temporary by default.',
         'A <strong>Worker</strong> can call a <strong>WebAssembly</strong> library. Its temporary files last for one request. <strong>Containers</strong> can run Linux and FFmpeg. Save the finished file before the temporary disk goes away.']
      ],ids:[8,9,10,51,52]
    },
    {
      title:['9. Build only what you need','9. What can we leave out?'],
      body:[
        ['You want to put a family songbook online. It has twelve finished songs. No accounts. No uploads. What can you delete from the architecture?',
         'You have twelve finished songs and a public songbook. Nobody has to sign in or upload anything. How little do you need?'],
        ['A directory of audio and one HTML page served by nginx would work. Give a host that directory and let it serve the files. On Cloudflare, Workers Static Assets can do the job.',
         'Put the files and one HTML page in a folder. nginx can serve it. If you’d like someone else to host the folder, use Workers Static Assets. You’re done.'],
        ['Now let Mark add a private take. That one change earns you permission checks, somewhere to write and a way to recover a failed upload. A live room still buys you nothing until two people have to agree on the same changing fact.',
         'Now Mark wants to upload a private take. Check who he is, save the file and plan for a failed upload. Does anyone have to settle a fight over the last carrot? You can still leave out the shared room.'],
        ['<strong>Try this brief on the next feature.</strong>','<strong>Try asking your coding assistant this.</strong>'],
        ['<blockquote>Start with the simplest solution on one Linux machine. Show a concrete failure or operating burden that justifies each extra part. Give the smallest Cloudflare design that works with both laptops off. For each service, say which process, file or network call it replaces and what happens on a restart, a retry or two simultaneous writes. Leave out anything we cannot justify. Show how to verify the result.</blockquote>',
         '<blockquote>Make it work on one Linux computer first. Show me what breaks and fix just that part. Now let me turn off both laptops. For each Cloudflare service, tell me which file or program it replaces. Stop the program in the middle of a job. Try the job twice. Let two phones tap at once. Show me what survives and take out anything we don’t need.</blockquote>']
      ],ids:[]
    }
  ],
  // [name, Unix analogy, normal steps, prompt, Grug steps, prompt, docs path, search aliases]
  terms:[
    [
      "Workers Static Assets",
      "nginx root + sendfile(2)",
      ["A player opens Ancestral. Everyone needs the same map tiles, fonts and title screen.","Copy the build into /var/www/game and set that as the nginx root. A request for /town.png now reads one file.","Serving the same bytes from Austin makes every other continent wait. Send copies close to players and let a path lookup handle public files.","Workers Static Assets deploys a directory alongside your code and serves matching files directly by default. Use run_worker_first on private paths so your code can check access."],
      "Serve the public files in dist/ with Workers Static Assets. Route /api/* and /private/* through the Worker first and test unauthorized requests.",
      ["Everyone playing the game needs the same tree picture.","Put tree.png in /var/www/game. Let nginx send it to anyone who asks.","Why make Seoul wait for a picture from Texas? Keep copies near the players.","Workers Static Assets sends matching files from your folder. For private files, use run_worker_first so your code can check who’s asking."],
      "Serve dist/ with Workers Static Assets. Run the Worker first for /api/* and /private/*. Check that a stranger can’t open private files.",
      "workers/static-assets/",
      "static site web page website HTML javascript CSS hosting httpd static files directory CDN sendfile root"
    ],
    [
      "Workers · fetch handler",
      "FastCGI with an event loop",
      ["Luna taps Save. The game has to check who she is and record her new score.","Have nginx pass POST /api/save to a FastCGI program. It checks the session, writes the score and replies with JSON.","The program needs the request and a way to answer. Let the host own the listening socket, TLS certificates and process startup.","Cloudflare calls your Worker’s fetch handler with a Request. Return a Response after the save succeeds or an error if it fails."],
      "Implement POST /api/save in a Worker fetch handler. Authenticate the player, validate the score, persist it and return an appropriate JSON response.",
      ["Luna taps Save after she gets a high score.","nginx passes POST /api/save to a FastCGI program. It checks the player, saves the score and replies.","Can the host look after the port and certificate so the program can focus on saving scores?","The Worker’s fetch handler gets a Request. Save the score, then send a Response saying how it went."],
      "Handle POST /api/save in a Worker. Check the player and the score, try to save it and tell the phone in JSON whether it worked.",
      "workers/runtime-apis/handlers/fetch/",
      "cgi backend server REST listen bind accept API Request Response HTTP POST webhook"
    ],
    [
      "Isolate · workerd",
      "One event loop in a shared runtime",
      ["You have hundreds of tiny JavaScript programs to run on one server. Each needs private memory.","Start each script in its own Linux process. The kernel keeps their memory separate.","A thousand engines allocate memory before the scripts do anything. Share the engine and give each script its own heap.","Cloudflare’s workerd runtime hosts V8 isolates with separate heaps. Requests can overlap or land in another isolate, so keep player sessions out of globals."],
      "Review Worker globals for cross-request data leaks. Keep only disposable caches there and move player sessions into shared storage.",
      ["You have hundreds of little programs. Each one needs its own space.","Run each script in its own Linux process. The kernel keeps their memory separate.","Each copy of the JavaScript engine takes up memory. Could the scripts share one engine and still keep their variables apart?","workerd runs V8 isolates. Each has its own memory, but two requests can use the same isolate. Don’t leave a player’s login in a shared variable."],
      "Check the Worker’s global variables. Keep only things you can throw away. Move logins to shared storage and test with two players at once.",
      "workers/reference/how-workers-works/",
      "V8 runtime heap process globals memory JavaScript"
    ],
    [
      "Bindings · env",
      "Inheriting an open file descriptor",
      ["The photo uploader needs to save pictures in one album. Giving it the keys to every album would be risky.","Restrict a child process to the album directory with a filesystem sandbox. Pass it an open directory descriptor to use with openat.","A descriptor is useful only where the kernel recognizes it. Give each deployment a named handle to the right remote resource instead.","Cloudflare bindings put those handles on env. Your code can call env.MEDIA.put on its assigned R2 bucket without carrying an account API key."],
      "Bind the private R2 bucket as MEDIA and D1 as DB. Give staging separate resources and confirm it cannot write production data.",
      ["Your photo app only needs permission to add pictures to one album.","Run a child process in a sandbox. Give it a handle to that album so it can save pictures with openat.","A handle like 7 means nothing on another machine. Give the album a name that the host can look up.","Cloudflare bindings put handles on env. Call env.MEDIA.put to add a picture without giving the app your whole account key."],
      "Bind R2 as MEDIA and D1 as DB. Give the test app its own pair. Check that a test photo stays out of the real album.",
      "workers/runtime-apis/bindings/",
      "FD passing SCM_RIGHTS credentials permissions API capability resource handle bucket environment"
    ],
    [
      "Custom Domain · Route · workers.dev",
      "nginx server_name and location",
      ["You want to try a new API, then put it on its own hostname or under /api/ on the site you already run.","Use nginx server_name for a whole host and location /api/ to forward just that part of an existing site.","One rule sends everything to your code. The other must leave the old site in charge of every unmatched path.","Cloudflare gives you a workers.dev address to try the code. A Custom Domain puts the Worker in charge of a hostname, while a Route matches a pattern in front of a proxied site."],
      "Use a Custom Domain for api.example.org and a Route for example.org/api/* on the existing proxied site. Test the original homepage and disable unused workers.dev access.",
      ["You want to try a new API without breaking your home page.","Use nginx server_name to pick a whole site or location /api/ to pick one part.","The home page still needs to go to the old site. Which requests belong to the new program?","Try a Worker on workers.dev. A Custom Domain sends it a whole hostname. A Route sends it matching paths on a site behind Cloudflare."],
      "Use a Custom Domain for api.example.org and a Route for example.org/api/*. Check the home page and turn off unused workers.dev access.",
      "workers/configuration/routing/",
      "DNS hostname reverse proxy path routing domain"
    ],
    [
      "Pages · Pages Functions",
      "Static webroot with optional request handlers",
      ["A band keeps its songbook in Git. Each push should publish the edits, and one form needs to collect song requests.","A Git hook builds the HTML and copies it into the nginx webroot. Forward /requests to a small program that stores submissions.","Every preview now needs its own matching files and form code. Let the same build publish both and use the path to choose the handler.","Cloudflare Pages builds sites from Git and can publish branch previews. Pages Functions let you run server code on selected paths using the Workers runtime."],
      "Check whether the songbook uses Pages or Workers. On Pages, keep Git previews working and add a Pages Function for /requests with separate preview storage.",
      ["A band puts a new songbook online. Fans want a way to ask for songs.","A Git hook builds the pages and copies them to nginx. A program at /requests takes song requests.","A preview could show new songs but use yesterday’s form. How do you publish the two together?","Pages builds the site from Git and can make a preview for each branch. Pages Functions can run code where the form sends its answers."],
      "Check whether we use Pages or Workers. On Pages, add a Function for /requests. Keep previews working and save test requests separately.",
      "pages/",
      "git preview branch deployment static website functions"
    ],
    [
      "Placement · Smart Placement",
      "Move the process closer to its database",
      ["A player in Seoul opens a profile. Loading it takes four database calls in Texas, each depending on the last.","Run the API near Seoul and time each SQL call. Then run the same program beside the database and measure again.","Four ocean crossings for four answers can cost more than one trip for the finished profile. Choose where to run the code by measuring the whole request.","Workers Placement lets you steer execution toward a backend. Smart Placement uses observed traffic to choose a location automatically when moving the work looks faster."],
      "Measure end-to-end profile latency with default placement and Smart Placement under similar traffic. Compare slow requests as well as the median.",
      ["A player in Seoul wants a profile stored in Texas.","Time all four database calls from Seoul. Then run the same program next to the database.","Four trips across the ocean can take longer than sending one question and getting the whole profile back.","Workers Placement lets you run code near the database. Smart Placement watches how long requests take and can move the work for you."],
      "Compare total load time with and without Smart Placement under similar traffic. Include both typical and slow requests.",
      "workers/configuration/placement/",
      "latency region backend database round trip"
    ],
    [
      "CPU time · wall time",
      "time(1) user + sys versus real",
      ["A song export takes six seconds. How much would a faster processor help?","Run time ./export-song and compare real with user plus sys. On a single thread, a big gap points to time spent waiting.","Waiting five seconds for an upload and spending five seconds encoding sound feel identical to the listener. They need different fixes and separate measurements.","Workers measure wall time for the whole job and CPU time for code execution. Network waits count toward only the first, so check your CPU budget before tuning the encoder."],
      "Measure Worker CPU time and wall time for the same export. Separate upload waits from encoding and check the applicable CPU limit.",
      ["A song takes six seconds to save. Would a faster computer help?","Run time ./export-song. For one thread, compare real with user plus sys.","The processor worked for one second and waited five for the network. Where would a faster processor help?","Wall time includes the wait. CPU time counts the work. Your plan and how the Worker starts affect its CPU limit."],
      "Measure both times for one song. Show how long the upload took, how much work went into the sound and what CPU limit applies.",
      "workers/platform/limits/",
      "duration performance profiling I/O wait timing limits"
    ],
    [
      "Node.js compatibility · virtual fs",
      "A partial libc and request-local tmpfs",
      ["An old JavaScript music library reads a template from disk and writes a temporary score before returning it.","On Linux, run node render.js with a read-only template and a fresh directory from mktemp -d for each job.","Two jobs using the same scratch filename could overwrite each other. Give each request a private workspace and share only the read-only inputs.","Node.js compatibility in Workers gives the fs module a virtual filesystem. Read bundled files from /bundle and use /tmp within one request, saving finished scores elsewhere."],
      "Check the library’s Node.js APIs and compatibility date. Read templates from /bundle, write scratch files to /tmp and persist the final score in R2.",
      ["An old music library needs real file names to work.","Run node render.js with a read-only template. Use mktemp -d for a fresh folder for each song.","Two jobs might both write tmp.mid. How can they share the template without mixing their work?","Workers can give Node’s fs a virtual file system. Read from /bundle. Files in /tmp go away after the request. Save your song elsewhere."],
      "Check the Node APIs and compatibility date. Read from /bundle, use /tmp for scratch files and save the finished score in R2.",
      "workers/runtime-apis/nodejs/fs/",
      "filesystem tmpfs temporary directory nodejs files scratch"
    ],
    [
      "WebAssembly · Wasm",
      "A portable compiled library",
      ["Tabulate already has a fast score parser written in Rust. You want to call it from JavaScript without maintaining a second parser.","Compile a shared library on Linux. A small wrapper passes it the score bytes and reads back the notes.","That library expects a particular processor and operating system. Compile the same logic to a portable instruction set and supply only the functions it needs.","Workers can load a precompiled WebAssembly module, also called Wasm, and call its exports. The parser still shares the Worker’s CPU and memory limits."],
      "Compile the Rust score parser to Wasm, import it in the Worker and benchmark a real score including the cost of copying bytes. Check results against the Linux parser.",
      ["You already have a Rust program that knows how to read music.","Build a Linux .so library. Give it the music file as bytes and get notes back.","A new computer might not run the old library. Can you build it in a form both machines understand?","Workers can load a library built as WebAssembly, also called Wasm. It shares the Worker’s time and memory limits."],
      "Build the Rust reader as Wasm. Time a real score, including copies of the data. Check that the notes match the Linux version.",
      "workers/runtime-apis/webassembly/",
      "C C++ Rust compile native library binary export"
    ],
    [
      "Cloudflare Containers",
      "An isolated Linux process tree and rootfs",
      ["You need to turn a WAV recording into a smaller file using the same ffmpeg build you tested on your laptop.","Install ffmpeg and its codecs on Linux, then run ffmpeg -i take.wav take.mp3.","A different build may lack your encoder. Package the executable and libraries together so each job starts with the same tools.","Cloudflare Containers lets you run your Linux image. Local disk is temporary by default, so copy the result to persistent storage before the instance stops."],
      "Package the tested ffmpeg build in a Cloudflare Container. Write the finished MP3 to R2, record its key in D1 and verify it after restarting the instance.",
      ["Your WAV file is too big to share easily. You’d like a smaller MP3.","Run ffmpeg -i take.wav take.mp3 on Linux with the right sound tools installed.","A different machine might have FFmpeg but no MP3 encoder. Could you pack them together?","Cloudflare Containers runs a Linux image with your tools inside. The disk can disappear when the container stops. Save the song elsewhere."],
      "Run FFmpeg in a Cloudflare Container. Save the MP3 to R2 and its name in D1. Check that you still have the song after a restart.",
      "containers/",
      "native binary fork execve unshare cgroups process Docker shell Linux ffmpeg codec transcode image executable"
    ],
    [
      "D1",
      "SQLite behind an RPC interface",
      ["Which phones are still running an old version of Ancestral, and who owns them?","Open sqlite3 apps.db and join devices to users by user ID. Index the app and installed build so the query can skip unrelated records.","Each API machine with its own database file would see only part of the fleet. Give every handler access to one shared set of tables.","Cloudflare D1 provides a managed database with SQLite query semantics. A Worker runs SQL through a binding such as env.DB, leaving the database file with the service."],
      "Design D1 tables for users, devices and releases. Query outdated installs by numeric build and check the query plan before adding indexes.",
      ["One phone is still running an old Ancestral build. Whose is it?","Open sqlite3 apps.db. Join the phone and people tables. Add an index on app and build to find old copies faster.","Three servers keeping their own files might give three answers. Let them all ask the same set of tables.","D1 keeps shared tables. Your Worker can use SQLite queries through env.DB without copying the file."],
      "Make D1 tables for people, phones and releases. Find old installs by build number. Check which indexes save time.",
      "d1/",
      "database sql files persistent storage schema relational join query index tables SQLite relational"
    ],
    [
      "D1 read replication · Sessions",
      "Read replicas with a progress watermark",
      ["You change your profile name and open another screen. The old name pops right back.","On Linux, send writes to the main database and let nearby copies answer reads. A copy can be a few changes behind.","Have the save return a marker for the last change it saw. The next read should use a copy that has reached at least that point.","D1 read replication adds regional copies. The Sessions API keeps queries in order for a session, and a bookmark carries its progress into the next request."],
      "Enable D1 read replication and use the Sessions API. Return getBookmark() after a profile update and pass that value into withSession() on the next read.",
      ["You change your name. The next screen still shows the old one.","Write to the main database. Let nearby copies handle lookups. Some may be a little behind.","Give the phone a receipt for the change. The next copy needs to catch up to the receipt before it replies.","D1 read replication makes nearby copies. Sessions keep your reads moving forward. A bookmark carries the receipt to the next request."],
      "Use D1 Sessions with read replication. Pass the save’s getBookmark() value to the next withSession() call. Check that the new name stays put.",
      "d1/best-practices/read-replication/",
      "read after write sequential consistency replica lag bookmark"
    ],
    [
      "R2 · bucket · object · key",
      "A file archive with GET and PUT",
      ["Update All needs to download a particular APK even after a newer build appears.","Keep each release at a distinct path under /srv/builds and let nginx serve the bytes. Record its path and checksum in the release table.","The build server can disappear, and a second server still needs the same files. Give the archive its own address and look up each upload by name.","R2 stores each file as an object inside a bucket. Its key is a unique name within that bucket, so android/258.apk is one key and the slash only looks like a directory."],
      "Store each signed APK under a unique R2 key and prevent overwrites. Keep the build, byte size, checksum and key in D1 and verify the download.",
      ["A phone starts getting build 258 just as build 259 goes up.","Keep each build in its own file under /srv/builds. Let nginx send the exact one the phone asked for.","The machine that built the app is going home. Can you keep the files somewhere both servers can reach?","An R2 bucket holds files called objects. The APK is the object. Its name, android/258.apk, is the key. Even the slash is part of the name."],
      "Give each signed APK a new R2 key. Prevent overwrites. Save the build number, size, checksum and key in D1 and check the download.",
      "r2/buckets/",
      "files photos soundtrack audio music blob upload persistent storage S3 object store APK archive GET PUT version download"
    ],
    [
      "Presigned URL",
      "A temporary capability for one file operation",
      ["Mark wants to upload one guitar take from his phone. The other recordings must stay private.","Have the Linux API check his membership, accept the upload and copy it to private storage.","Every byte now travels through your API twice. Let the API authorize one destination and operation, then let storage check that permission itself until it expires.","An R2 presigned URL can allow PUT to one object key for a limited time. Anyone holding the link can reuse it until expiry, so keep its lifetime short."],
      "Verify album membership and issue a short-lived R2 presigned PUT for a new recording key. Keep the bucket private and avoid logging the URL.",
      ["Mark wants to add one solo to a private album.","Your server checks Mark’s login, takes the file and sends it on to storage.","That’s two trips for a big file. Could your server give Mark a short pass to send it straight to storage?","An R2 presigned URL can allow a PUT to one key for a short time. Anyone with the link can reuse it until it expires."],
      "Check that Mark belongs to the album. Give him a short-lived R2 link for a PUT to a fresh key. Keep the bucket private and the link out of logs.",
      "r2/api/s3/presigned-urls/",
      "signed URL bearer access expiration upload download"
    ],
    [
      "Workers KV · namespace",
      "A globally cached gdbm dictionary",
      ["Every Ancestral player needs the same set of menu labels. Those labels change once a month.","Store each language under a key in a gdbm file and keep a copy near each game server.","Pushing every edit to every machine immediately costs effort. Let each location fetch a value when asked and reuse it for a while.","Workers KV groups keys in a namespace and caches reads near users. Changes can take a minute or longer to appear elsewhere, which makes this a poor place to decide who redeemed an invite."],
      "Store translated menus in a KV namespace by language. Test a stale read after publishing an edit and keep invite redemption in transactional storage.",
      ["A million players need the same menu. The words change once a month.","Store one menu per language in gdbm and give the servers copies.","Does a fixed typo need to reach every player right away? If it can wait, each place can keep a copy for a while.","Workers KV groups names in a namespace. Nearby copies can show an old value for a minute or longer. Keep single-use invites somewhere else."],
      "Save menus by language in a KV namespace. Check that old copies still work. Use a transaction for invites that should work only once.",
      "kv/concepts/how-kv-works/",
      "persistent storage database redis key value dictionary eventual consistency stale cache translation labels gdbm"
    ],
    [
      "Durable Object storage",
      "A private SQLite database per daemon",
      ["A winning goal should end the match and raise the score exactly once, even if the game restarts halfway through.","Have the match process write the goal ID and score to SQLite in one transaction. A unique goal ID catches a repeated message.","If the process restarts elsewhere, its old disk may be unreachable. Tie the records to the match’s identity so the next process can recover them.","SQLite-backed Durable Object storage gives each match its own private, strongly consistent database. Record the goal and score together before broadcasting the result."],
      "Use a transaction in the match Durable Object to reject repeated goal IDs and commit the score and final state together. Broadcast after commit and test a restart followed by a retry.",
      ["A phone sends the winning goal twice. How do you count it once?","Give the goal a unique ID. Save it and the new score together in one SQLite transaction. Reject a repeated ID.","The game might wake up on another computer. Where can you keep a record that follows the match?","Each Durable Object can have its own SQLite storage. Save the goal and the new score together before you tell everyone who won."],
      "Save the goal ID, score and winner in one Durable Object transaction. Restart the game and send the goal again. Check that it counted once.",
      "durable-objects/api/sqlite-storage-api/",
      "persistent storage database concurrency mutex lock save game sqlite SQL transaction persistence private database deduplicate atomic"
    ],
    [
      "Cache API",
      "A local HTTP response cache",
      ["Hundreds of players refresh the same public leaderboard after a match. Sorting every score each time slows the game down.","Use nginx proxy_cache to keep the finished response for ten seconds. When it expires, run the query again.","Sometimes the program knows which replies are safe to share only after it builds them. Let it look up and save complete public responses itself.","The Workers Cache API exposes caches.default.match and put at the current data center. Another location may miss, so keep the source scores and regenerate the response when needed."],
      "Cache only the public leaderboard response for ten seconds using caches.default and Cache-Control. Test a miss, expiry and a signed-in request containing private details.",
      ["A hundred people ask who won. Do you need to sort the scores a hundred times?","Let nginx proxy_cache keep the answer for ten seconds. Then ask for a fresh one.","Some replies include private details. Check what’s in the reply before sharing it with everyone.","Use match and put on caches.default to keep a nearby copy with the Workers Cache API. Another town might have no copy, so keep the real scores too."],
      "Keep public scores in caches.default for ten seconds. Test an empty cache and an expired copy. Check that no private details get saved.",
      "workers/runtime-apis/cache/",
      "caches.default response HTTP local eviction expiry TTL"
    ],
    [
      "Hyperdrive",
      "PgBouncer with optional query caching",
      ["Your song library already lives in PostgreSQL. Opening a fresh connection for each search takes longer than the search.","Run PgBouncer beside the database and let requests borrow established connections for each transaction.","A busy app needs to reuse those connections across many short-lived callers. For repeated searches, it could also reuse the answer when a little delay in seeing edits is acceptable.","Hyperdrive pools connections to an existing PostgreSQL or MySQL database and can cache eligible reads. Use a cache-disabled configuration for reads that must reflect a recent write."],
      "Connect the Worker to existing PostgreSQL through Hyperdrive. Measure pooled search latency and use an uncached configuration for reads immediately after edits.",
      ["Opening the database takes longer than finding a song.","Run PgBouncer near Postgres. Borrow an open connection for one job and give it back.","What if thousands of programs need to borrow connections? Can they also reuse an answer when the same question keeps coming up?","Hyperdrive shares open connections to Postgres or MySQL. It can also keep copies of answers. Turn that part off when you need to see a new edit right away."],
      "Connect Hyperdrive to the existing Postgres database. Time a few searches. Turn off caching and check that a fresh edit shows up.",
      "hyperdrive/",
      "Postgres PostgreSQL MySQL database connection pool query caching"
    ],
    [
      "Durable Objects · DO",
      "A named daemon with an epoll loop",
      ["Two players tap the last free foosball seat at the same instant. Both phones think they got it.","Run one Linux daemon per table and feed its event loop both requests. The first claim marks the seat taken before the second is checked.","Two machines can each start a referee for the same table. Route every claim for that table to one decision maker, while other tables keep playing independently.","A named Durable Object coordinates one table across requests. Other calls can slip in during an external network wait, so check and claim the seat in one storage transaction."],
      "Use one Durable Object per table. Atomically claim the last seat, retry safely and test two simultaneous players plus an instance restart.",
      ["Two players want the last stool. Who gets to sit down?","Give each table a program that checks requests in order. Mark the stool taken before handling the next request.","Two servers could each put someone in the same seat. Give the table a name and send both players to the same judge.","A Durable Object can act as the judge for one table. Other requests can arrive while it waits for the network. Check and claim the seat in one transaction."],
      "Make one Durable Object per table. Have two players try for the last stool at once. Restart the room and try the same request again.",
      "durable-objects/concepts/what-are-durable-objects/",
      "epoll epoll_wait multiplayer mutex lock daemon server socket chat rooms stateful race condition shared memory actor coordination concurrency atomic transactions game server"
    ],
    [
      "Namespace · getByName · stub",
      "A name service returning an RPC handle",
      ["Ancestral has a thousand matches. How does a move from one phone reach the same referee as a move from the other?","Give each Linux referee a Unix socket such as /run/matches/42.sock. Look up the socket from the verified match ID and send the move.","Socket paths work on one machine. Give the match a stable name and the caller a handle that can find it again even if it moves.","A Durable Object namespace groups objects of one class. Calling env.MATCHES.getByName(\"42\") returns a stub that forwards method calls to that named match."],
      "Check match membership on the server, derive the authorized match ID and call getByName on the MATCHES namespace. Test that both players reach the same object and outsiders are rejected.",
      ["A thousand matches are running. Which one should get your next move?","Give match 42 the socket /run/matches/42.sock. Check that the player belongs, then send the move there.","That socket won’t exist on a different machine. Can you keep using the same match name wherever it runs?","A Durable Object namespace groups objects of one kind. env.MATCHES.getByName(\"42\") gives you a stub, a handle that sends calls to match 42."],
      "Check membership before using MATCHES.getByName. Show that two teammates reach the same match and a stranger can’t join it.",
      "durable-objects/api/namespace/",
      "object ID RPC handle lookup routing match name"
    ],
    [
      "WebSockets · WebSocketPair",
      "A framed, full-duplex socketpair(2)",
      ["When Luna walks across town, Jason should see her move. Either phone might have the next update.","Keep a network connection open from each phone to a Linux daemon. Use epoll to notice incoming moves and forward them to the other players.","TCP hands you bytes. One read can contain half a move or three moves, so give each update a message boundary browsers understand.","A WebSocket carries messages both ways after an HTTP upgrade. In a Worker, WebSocketPair creates two ends so you can return one to the client and handle the other on the server."],
      "Authenticate the WebSocket upgrade, group players by town in a Durable Object and drop obsolete movement updates. Send a fresh snapshot after reconnect.",
      ["Luna walks past Jason. His screen still shows an empty road.","Keep the phones connected. Linux uses epoll to tell your program when there’s news to pass along.","A TCP connection delivers bytes. How do you tell where one step ends and the next begins?","After an HTTP upgrade, WebSockets let you send whole messages both ways. A Worker can give the phone one end of a WebSocketPair and keep the other."],
      "Check the player before the WebSocket upgrade. Use a Durable Object for the town. Ignore stale moves and send a fresh map when the phone reconnects.",
      "workers/runtime-apis/websockets/",
      "epoll epoll_wait multiplayer presence chat live real time realtime ws wss online push async broadcast upgrade bidirectional full duplex polling motion"
    ],
    [
      "WebSocket Hibernation API",
      "A supervisor holds idle connections",
      ["A family chat stays quiet overnight. You want the next message to arrive without keeping an entire room process awake for hours.","On Linux, let a supervisor keep the open connections and watch them with epoll. Start the room logic when a message arrives.","The new process has no memory of which connection belongs to which person. Keep a little identity data with each connection and save room history separately.","The WebSocket Hibernation API keeps connections open when an idle Durable Object leaves memory. On wake, read socket attachments and reload room history from storage."],
      "Use ctx.acceptWebSocket for the room and attach each verified member ID. On wake, restore the attachments, recheck membership and recover history from durable storage.",
      ["The family chat is quiet all night. Does the room have to stay awake?","Keep the connections open in a Linux program. Watch them with epoll and wake the room when someone types.","When the room wakes up, how does it remember who’s there? Put a name tag on each connection and save the chat.","The WebSocket Hibernation API lets Cloudflare hold the connections while a Durable Object sleeps. On waking, read the tags and saved messages."],
      "Use ctx.acceptWebSocket. Attach the verified member ID to each connection. After the room wakes, read the tags, recheck membership and restore the chat.",
      "durable-objects/best-practices/websockets/",
      "sleep wake idle connection attachment hibernate chat"
    ],
    [
      "Streams · server-sent events (SSE)",
      "pipe(2) or tail -f over HTTP",
      ["Tabulate is transcribing a long recording. Mark wants to see which minute it has reached while the job is still running.","Have the job append progress lines to a log and watch them with tail -f. A web handler can forward each line as it arrives.","A browser needs to know where one update ends and the next begins. Send each event with a delimiter and let the browser reconnect if the connection drops.","A Worker can send chunks through a ReadableStream. Server-sent events add a text/event-stream format for one-way updates to EventSource, while commands like Cancel use another request."],
      "Stream transcription progress over SSE with event IDs. On reconnect return current status, and send cancellation through a separate authenticated POST.",
      ["Mark wants to see how much of his song is done.","Write updates to a log. Run tail -f to watch each line arrive.","The browser may get half an update or several at once. How can it tell them apart and pick up again if the line drops?","A Worker can send pieces with ReadableStream. With text/event-stream, EventSource can read one update at a time. The Stop button sends a separate request."],
      "Send progress as server-sent events with IDs. Show the latest status on reconnect. Check the user before handling a separate Stop request.",
      "workers/runtime-apis/streams/",
      "push live stream output streaming response EventSource text/event-stream one way notifications progress updates"
    ],
    [
      "Service bindings · RPC",
      "Private Unix domain socket plus RPC",
      ["Two download apps need the same release checks. Nobody outside those apps needs to call the checker.","Put the checks in one Linux process and listen on a Unix socket. File permissions limit which clients can reach it.","The callers now run on different machines. Give only approved programs a way to reach the checker, plus a way to call a method without writing a new HTTP endpoint.","A service binding privately connects one Worker to another. Use it to forward a request or call an exposed method directly through RPC."],
      "Give each authorized download Worker a service binding to a private release validator. Call validateRelease by RPC and confirm the validator has no public route or workers.dev endpoint.",
      ["Two apps need the same check before they offer a download.","Put one checker behind a Unix socket. Use file permissions to decide who can call it.","The apps move to separate computers. How do you let just those apps keep using the checker?","A service binding links two Workers without a public address. Pass along a request or use RPC to call a method by name."],
      "Give the download Workers a private service binding. Call validateRelease with RPC. Check for public routes and unwanted workers.dev access.",
      "workers/runtime-apis/bindings/service-bindings/",
      "ipc AF_UNIX socket unix socket remote procedure call private service internal method"
    ],
    [
      "Outbound fetch · subrequest",
      "libcurl",
      ["Ancestral needs the forecast for Seoul. The weather provider’s key belongs on the server.","Have the Linux API use libcurl to request the forecast with a timeout. Parse the answer and send the phone only the weather fields it needs.","The phone’s request may arrive instantly while the provider stalls. Treat the call you make as a separate request with its own deadline and error handling.","A Worker’s fetch handler receives the incoming request. Calling fetch(url) inside it makes an outbound HTTP subrequest that counts toward the Worker’s limits."],
      "Fetch Seoul weather from a fixed upstream URL in the Worker. Keep the key in a secret, set a timeout, check response.ok and handle a provider outage.",
      ["Your phone wants to know if it will rain in Seoul. Does it need the weather company’s key?","Keep the key on a Linux server. Use libcurl with a time limit to get the forecast for the phone.","The weather service might take too long to answer. How long should the phone have to wait?","The Worker’s fetch handler hears from the phone. Calling fetch(url) asks the weather service. That call uses one of the Worker’s allowed subrequests."],
      "Keep the weather key in a Worker secret. Call a fixed forecast URL with a time limit. Test both a bad answer and no answer.",
      "workers/runtime-apis/fetch/",
      "HTTP client outgoing request upstream libcurl timeout"
    ],
    [
      "TCP sockets · connect()",
      "connect(2) on a stream socket",
      ["A studio meter publishes a retained MQTT reading. Subscribe to its topic to get the latest value.","On Linux, an MQTT library opens a TCP connection to the broker, negotiates TLS and exchanges protocol packets.","An HTTP client expects a status line and headers. The broker speaks a different protocol, so you need a way to send and receive bytes directly.","Workers TCP sockets provide outbound connect() with readable and writable streams. You still need protocol code, and some addresses and ports are blocked."],
      "Verify that Workers TCP sockets allow the broker and port. Use TLS, a compatible MQTT client and a timeout, then close the socket after the reading.",
      ["The studio meter speaks MQTT. You want to see how loud the guitar got.","An MQTT library opens a TCP connection to the broker, sets up TLS and trades packets.","An HTTP client expects a web reply. The meter needs a program that can read MQTT bytes instead.","Workers TCP sockets use connect() to open a line and give you streams to read and write. Some addresses and ports are off limits. You still need the MQTT library."],
      "Check whether Workers can reach the broker and port. Use TLS and an MQTT client. Set a time limit and close the connection after reading.",
      "workers/runtime-apis/tcp-sockets/",
      "outbound network TCP protocol binary stream MQTT TLS port"
    ],
    [
      "Inbound TCP and UDP · Spectrum",
      "inetd, accept() and recvfrom()",
      ["An old arcade cabinet sends scores over a TCP connection and player positions in UDP packets. Neither looks like a web request.","Bind a port for each protocol. Use accept() to get a stream of bytes from each TCP client and recvfrom() to read individual UDP packets.","If the game code runs only when called, who keeps those ports open between turns? Leave a listener running and hand each new conversation to the game.","Spectrum can pass inbound TCP connections and UDP flows to a Worker’s connect() handler in public beta. A service binding can also deliver TCP internally."],
      "Check Spectrum eligibility for both protocols. Test the Worker’s connect() handler with one split TCP score and two separate UDP position packets.",
      ["An old arcade game sends scores over TCP and dance steps over UDP. It doesn’t speak HTTP.","Listen on two Linux ports. After accept(), read the stream of TCP bytes. Use recvfrom() for separate UDP packets.","Who can listen on the ports between rounds and call your code when a player starts?","Spectrum can pass TCP or UDP traffic to a Worker’s connect() handler in public beta. A service binding can pass TCP traffic inside the app too."],
      "Check the plan first. Use Spectrum and connect() to test a score split across two TCP writes and two separate UDP packets.",
      "workers/reference/protocols/",
      "socket listen stream datagram binary protocol"
    ],
    [
      "ctx.waitUntil()",
      "Finish an HTTP reply before filling the cache",
      ["The phone has its map tile ready. Why wait for the server to save another copy?","A Linux web server can finish the response, then write the tile into its disk cache before handling the next job.","A host that stops your code when the reply goes out may cut that write short. You need a way to say which unfinished work deserves a little extra time.","Pass the cache write to ctx.waitUntil(). After the HTTP response or disconnect, all such tasks share up to 30 seconds and get no automatic retry."],
      "Use ctx.waitUntil() for a cache write with a cloned map response. Check that a failed write still leaves the player with a usable map.",
      ["The map is ready. Why wait while the server saves a copy for the next player?","Send the map now and save a copy to disk while the server keeps running.","A host can stop your code as soon as you send the map. How do you ask it for a little more time?","Pass the extra work to ctx.waitUntil(). The jobs share up to 30 seconds after the reply or disconnect. If one fails, it won’t try again on its own."],
      "Send the map right away. Use ctx.waitUntil() to save a copy in the cache. Check that a broken cache won’t spoil the reply.",
      "workers/runtime-apis/context/",
      "background response promise fire and forget HTTP cache"
    ],
    [
      "Cron Triggers · scheduled()",
      "crontab and crond",
      ["Check the download page every hour, even if nobody opens the app.","Add 0 * * * * /opt/bin/check-release to the server’s crontab. The clock daemon starts the script at the top of every hour.","The check takes seconds, yet something must stay awake to watch the clock. Put the timetable with the host and have it call your code when due.","A Cron Trigger holds the UTC timetable and calls the Worker’s scheduled() handler. Convert local rules such as bedtime using the family’s time zone."],
      "Run the release check with an hourly UTC Cron Trigger. Deduplicate alerts by release ID so an unchanged broken link produces one alert.",
      ["You want to check the download every hour, even when everyone is asleep.","Add 0 * * * * /opt/bin/check-release to crontab. Linux starts your script on the hour.","The check takes two seconds. Can somebody else watch the clock for the other 3,598?","Cron Triggers follow a schedule in UTC and call scheduled() when it’s time. For bedtime, work out what time that is where the child lives."],
      "Set an hourly Cron Trigger. Use scheduled() to check the download. Alert me only once for each broken release ID.",
      "workers/configuration/cron-triggers/",
      "cron job crond scheduler recurring timer periodic hourly UTC"
    ],
    [
      "Durable Object alarms",
      "A saved deadline and timerfd",
      ["A room has three guest passes, each expiring at a different minute. The last player just left.","Store the expiry times in SQLite, arm timerfd for the earliest one and wait in epoll. On wake, remove every expired pass and set the next timer.","The deadlines survive a process exit, but the open timer disappears. Store the next wake-up alongside the room so the host can restart it on time.","Each Durable Object can set one alarm at a time with setAlarm(). The host invokes alarm() at least once and retries failures, so removing an already expired pass must be harmless."],
      "Store pass deadlines in the room’s Durable Object. Rearm for the earliest deadline on changes and test duplicate alarm() calls with three staggered expiries.",
      ["Three guest passes run out at different times. They still have to expire after everyone leaves.","Save the times in SQLite. Use timerfd to wake up at the first one. Remove all expired passes and set the timer again.","After a crash you still have the list but the timer is gone. Who could keep the clock running for you?","Each Durable Object gets one alarm. Use setAlarm() for the earliest pass. The host may call alarm() again, so removing a pass twice should do nothing extra."],
      "Save three expiry times. Set one Durable Object alarm for the first. Reset it when the list changes. Test two calls for the same deadline.",
      "durable-objects/api/alarms/",
      "cron sleep wakeup timer schedule timeout timerfd epoll deadline expiry"
    ],
    [
      "Queues · producer · consumer",
      "A job spool and a pool of background processes",
      ["Mark wants to record the next take while Tabulate is still working out the notes in this one.","Save the audio, then drop a file containing its ID in /var/spool/tabulate. A background process claims that file, writes the score and removes the job.","What if it writes the score and dies before removing the job? Keep each job until someone confirms success, and use its ID to recognize a second attempt.","In Cloudflare Queues, the producer sends a message and the consumer handles it later. Delivery is at least once by default, so save one result per recording ID."],
      "Queue recording IDs after saving the audio. Test a consumer crash just after the score is saved and verify a retry reuses that result.",
      ["Mark wants to record another take while the computer is still counting notes in the first one.","Save the song. Put its number in /var/spool/tabulate. A helper picks it up, writes the score and removes the job.","What if the helper saves the score but stops before it removes the job? The next helper needs to check the song number first.","With Queues, a producer adds jobs and a consumer does the work later. The same job can arrive more than once. Keep one score per song ID."],
      "Queue the saved take by ID. Stop the consumer just after it saves the score. Check that the next try finds the same score.",
      "queues/reference/delivery-guarantees/",
      "background jobs task queue retry mq_send worker pool acknowledgement idempotency spool"
    ],
    [
      "Dead letter queue · DLQ",
      "A directory for jobs that exhausted their retries",
      ["One damaged recording fails every time Tabulate tries to read it. How can Mark find it after the other takes finish?","Count attempts in the spool. After the last failure, move the job file into failed/ and alert whoever can inspect the recording.","Retry forever and you waste a slot on the same bad file. Delete it and you lose the trail, so keep a separate place to inspect and rerun it.","Configure a dead letter queue (DLQ) on the Cloudflare Queues consumer to catch messages that reach the retry limit. Without one, those messages are discarded."],
      "Set a retry limit for transcription jobs and attach a DLQ. Alert on new failures and provide a replay command that checks the recording ID first.",
      ["The seventh take cuts off halfway. Trying it again won’t bring back the rest.","Count attempts. Move the job to failed/ when you reach the limit and let someone know.","Trying forever wastes time. If you throw the job away, how will Mark find out which take needs fixing?","A dead letter queue, or DLQ, holds jobs that run out of tries. Without one, Queues can drop those jobs after the last failure."],
      "Give the consumer a retry limit and a DLQ. Alert me when a job lands there. Check its song ID before trying it again.",
      "queues/configuration/dead-letter-queues/",
      "failed jobs quarantine replay poison message"
    ],
    [
      "R2 event notifications",
      "inotifywait feeding a job spool",
      ["When someone uploads a family photo, the album needs a thumbnail.","Run inotifywait -m -e close_write originals/ and hand each finished file to a thumbnail script.","Uploads now land in remote storage with no local directory to watch. Let storage announce each new original and keep a record until the script picks it up.","R2 event notifications send matching changes to a Queue. Filter object creation to originals/ and write results under thumbs/ so each thumbnail ends the job."],
      "Connect R2 object-create notifications for originals/ to a Queue. Write thumbnails under thumbs/ and test that one upload cannot start a resize loop.",
      ["A new cat picture arrives. The album needs a tiny copy.","Use inotifywait -m -e close_write originals/ to tell a script when a photo is ready to shrink.","The picture now goes to someone else’s disk. Can the owner tell your script when a new file arrives?","R2 event notifications can put a job in a Queue when a file lands in originals/. Save the small picture in thumbs/ so it won’t start another job."],
      "Watch originals/ with R2 event notifications. Write small copies to thumbs/ from a Queue consumer. Check that a copy never starts another job.",
      "r2/buckets/event-notifications/",
      "inotify object create bucket watcher file uploads"
    ],
    [
      "Workflows",
      "A shell script with checkpoints and a pause for approval",
      ["The book proof takes an hour to render. Its author might take three days to approve it.","Have a shell script validate the source, render a PDF, record the file path in SQLite and stop. An approval command reads that path and publishes the proof.","Now every interruption needs its own restart logic. Save each finished step’s result and let a later event resume the script exactly where it stopped.","Cloudflare Workflows saves completed steps and retries failures. Start a separate rendering job, then use step.waitForEvent() with a week’s timeout for approval."],
      "Run rendering separately. Wait up to seven days for approval of this proof ID in a Workflow, then publish once using that ID as an idempotency key. Test retries and timeouts.",
      ["The computer makes a book in an hour. The author spends three days thinking about a comma.","A script checks the book, makes a PDF and saves its path in SQLite. A second command sends the approved copy to the printer.","Power could go out between any two steps. Where should the job pick back up after the author decides?","Workflows remembers completed steps and can retry failed ones. Let another program make the PDF. Use step.waitForEvent() to wait for the author’s answer."],
      "Run the PDF job separately. Have a Workflow wait seven days for approval of that proof ID. Prevent duplicate prints. Test a late reply and a repeated job.",
      "workflows/",
      "checkpoint step retry resume orchestration durable execution approval"
    ],
    [
      "K2 · event streams",
      "An append-only log with a bookmark per reader",
      ["The dashboard needs each release immediately. An audit script catches up once a day and sometimes has to start over.","Append one JSON line per release to a log. Give each reader its own saved byte offset so one can be behind the other.","A reader that deletes a finished item starves the other one. Keep a shared history for a set time, with a separate place marker for each reader.","K2 keeps records in an event stream with independent subscriptions. The public beta on Workers Paid lets a new subscription replay from the oldest retained record."],
      "Write each release to K2 once. Give the dashboard and auditor separate subscriptions and verify a fresh auditor can rebuild from retained records.",
      ["You need to see each release now. Someone checking your work tomorrow needs yesterday’s list too.","Add one line per release to a file. Each reader saves its own place in the file.","Keep the old lines for a while so one person reading them won’t take them away from anyone else.","A K2 stream keeps the events. Each subscription remembers its own place. In the public beta on Workers Paid, a new reader can start at the oldest event still there."],
      "Write each release once to K2. Give the dashboard and the reviewer separate subscriptions. Test reading old events before they expire.",
      "k2/",
      "streaming kafka retention subscription offset replay"
    ],
    [
      "Basin · Pipelines, Catalog and SQL",
      "Log collection, Parquet files and SQL",
      ["Which Android build had the highest failure rate over the past year?","Have the updater append one JSON line per attempt. Convert each day’s file to Parquet with DuckDB and group the rows by build to count failures and attempts.","A year of files spreads across machines, and each report has to rediscover the files and columns. Give intake, table tracking and queries separate jobs.","Basin Pipelines cleans incoming events and writes them to R2. Basin Catalog tracks Iceberg tables and Basin SQL queries them across files."],
      "Send anonymized update outcomes through Basin Pipelines into an Iceberg table in Basin Catalog. Use Basin SQL to show attempts and failure rate by build.",
      ["Which build fails most often? The last failed update might just be the one you remember.","Log each try. Use DuckDB to turn each day’s rows into Parquet files. Divide failures by tries for each build.","After a year you have 365 files and three spellings of “version.” Could you clean up rows as they arrive and keep one list of files?","Basin Pipelines cleans rows and writes them to R2. Basin Catalog tracks Iceberg tables. Basin SQL counts across the files."],
      "Send anonymous update results to Basin Pipelines. Register an Iceberg table in Basin Catalog. Ask Basin SQL for tries and failure rates by build.",
      "basin/",
      "Pipelines R2 Data Catalog R2 SQL analytics data lake Iceberg DuckDB"
    ],
    [
      "Cloudflare Images",
      "ImageMagick behind nginx",
      ["Faces shows one portrait in a small grid and the same portrait much larger on a profile. Sending the full photo for every tiny face wastes data.","Run magick face.jpg -thumbnail 64x64 small.jpg, repeat at 256 pixels and serve both files with nginx.","Add a third size and every old photo needs another pass. Store one original and give each reusable resize rule a name the phone can request.","Cloudflare Images calls a named rule a variant. For a hosted photo, the delivery URL selects which size and fit to serve."],
      "Keep the original portrait in Cloudflare Images and define 64 and 256 pixel variants. Check the smaller one in the grid and the larger one on the profile.",
      ["Why download a poster-sized photo for a tiny face in a list?","Run magick face.jpg -thumbnail 64x64 small.jpg. Do it again for 256 pixels. Let nginx serve both.","Now you need a third size. Can you describe that size once and use it for every face?","Cloudflare Images calls a set of sizing rules a variant. Put the picture ID and the variant in the URL to get the right size."],
      "Keep the original in Cloudflare Images. Make 64 and 256 pixel variants. Check the size used in the list and on the profile.",
      "images/optimization/hosted-images/create-variants/",
      "image resize photo avatar optimization thumbnail"
    ],
    [
      "Cloudflare Stream",
      "ffmpeg and an adaptive video server",
      ["A guitar lesson plays beautifully on Wi-Fi and freezes halfway through the solo on the train.","Use ffmpeg to encode the same lesson at several bitrates. Cut matching segments, list them in an HLS playlist and serve them with nginx.","The player can now pick a smaller next segment when the signal drops. Someone still has to make, align and deliver those versions for every lesson, including live ones.","Cloudflare Stream takes an upload or a live feed and encodes and delivers multiple bitrates. An adaptive player chooses a version as the connection changes."],
      "Put one Tabulate tutorial on Cloudflare Stream. Throttle the phone connection during the solo and verify playback adapts without restarting.",
      ["The train loses signal just as Mark starts his solo. The video freezes.","Use FFmpeg to make big and small copies. Cut them at the same moments and list the pieces in an HLS playlist.","The player can switch to smaller pieces when the signal gets weak. Who can make all those pieces while Mark is playing live?","Cloudflare Stream makes and sends matching versions of a recording or live video. The player picks a size as the connection changes."],
      "Put a lesson on Stream. Slow the connection halfway through. Check that the song keeps playing.",
      "stream/",
      "HLS DASH encoding adaptive bitrate livestream video"
    ],
    [
      "Realtime SFU",
      "A WebRTC relay that selects tracks for each listener",
      ["In Ancestral you can hear the band inside the garage. Outside, you should hear only the people on the street.","Connect the phones directly with WebRTC. Every singer sends a separate copy of their microphone audio to each nearby listener.","With nine listeners each singer uploads nine copies. Send one track to a server and have it forward copies to a list that changes when people move.","Realtime SFU is a selective forwarding unit for WebRTC audio, video and data channels. Your backend authorizes publishers and chooses which tracks each listener subscribes to."],
      "Use Realtime SFU for room voice chat. Publish each microphone once and test that walking outside drops the garage tracks and adds the street tracks.",
      ["You walk three blocks from the garage and can still hear the drummer in the game.","Use WebRTC to connect phones. Each player sends a copy of their voice to everyone else in the room.","Nine friends means nine copies from your phone. Could you send one copy to a helper with a list of who’s still in the room?","Realtime SFU passes along selected sound, video and data. The game decides who can send and who’s still close enough to listen."],
      "Use Realtime SFU for room chat. Send the microphone sound once. Check that the drums go quiet when you leave the garage.",
      "realtime/sfu/",
      "VoIP voice calling WebRTC proximity chat selective forwarding unit tracks subscriber"
    ],
    [
      "Realtime TURN",
      "coturn as a fallback relay",
      ["A call rings and both people answer, but it goes silent whenever one phone is on hotel Wi-Fi.","Let WebRTC try a direct connection. Run coturn on a reachable Linux host and give both clients temporary credentials for that relay.","A firewall or router may block the direct path even though both phones can reach the relay. Keeping a public relay available near distant callers is another server job.","Realtime TURN provides the relay when WebRTC needs a detour. Your app still introduces the callers and decides who may join."],
      "Configure short-lived Realtime TURN credentials for an authorized call. Force relay-only mode in a test and verify audio passes in both directions.",
      ["The hotel phone rings. You answer and hear nothing.","Run coturn on a public Linux machine. Give each phone a short pass to use it. Let them try connecting directly first.","The hotel may let both phones call a server while blocking calls between them. Can you find a server near the family as they travel?","Realtime TURN gives the call a way around the block. The app still introduces the two callers and decides who can join."],
      "Give callers short-lived Realtime TURN passes. Make the test call go through the relay and check the sound both ways.",
      "realtime/turn/",
      "VoIP WebRTC NAT firewall ICE call audio"
    ],
    [
      "RealtimeKit",
      "A meeting server plus web and mobile libraries",
      ["The family wants one button to join a video call, a list of people in the room and a mute button that stays accurate.","Run a WebRTC media server on Linux. Keep a participant list in a separate service and send join, leave and mute updates to each client over a WebSocket.","After one phone reconnects, three screens disagree about who is muted. Give the call one shared meeting state and let all the clients subscribe to it.","RealtimeKit manages meetings and media with web and mobile SDKs and optional controls. Your backend checks membership, adds the participant and returns their join token."],
      "Use RealtimeKit for a family meeting and issue participant tokens only after checking membership. Test mute state and the roster after a reconnect.",
      ["The family needs a Join button, a list of faces and a quick way to mute the blender.","Run a WebRTC server on Linux. Use a WebSocket to tell everyone when a guest joins or mutes.","After someone reconnects, three phones disagree about who’s muted. Where can they check a shared list?","RealtimeKit manages the call and guest list and offers ready-made buttons. Your server checks the guest, adds them and gives them a token."],
      "Use RealtimeKit for a family call. Check membership before giving out a token. After reconnecting, check the guest list and mute state.",
      "realtime/realtimekit/",
      "meeting conference participant video chat SDK UI Kit"
    ],
    [
      "Email Routing and Email Workers",
      "Postfix aliases and procmail",
      ["Wobot sends crash reports to one address. How do you find every report for a particular build without opening each message?","Point a Postfix alias at a local mailbox. Use procmail to pass reports to a script that saves attachments and indexes build numbers in SQLite.","Forwarding gets a human a copy, while indexing needs the original message as input. Let the rule for each address choose a destination or call a program.","Email Routing can forward incoming mail to a verified address or invoke an Email Worker’s email() handler. To search the reports later, have that code save and index them."],
      "Route Wobot crash mail to an Email Worker. Keep attachments private in R2 and index message IDs and build numbers in D1 for repeatable imports.",
      ["Wobot sent 40 reports. You only want the ones from Tuesday’s build.","Give Postfix an address. Have procmail pass messages to a script that saves files and writes build numbers to SQLite.","Some addresses need a person to read the mail. Other addresses need a program to sort it.","Email Routing can send a message to a verified address or call an Email Worker’s email() handler. You still need to save the reports and make them easy to find."],
      "Send Wobot reports to an Email Worker. Save files privately in R2. Record the build and message ID in D1 once per email.",
      "email-service/api/route-emails/email-handler/",
      "incoming inbound email-service SMTP mail filter aliases"
    ],
    [
      "Email Service · Email Sending",
      "A transactional SMTP relay",
      ["An invited player needs a sign-in link in their email. The app must be able to start a new message.","Have the app hand mail to Postfix on localhost. Postfix can queue it and use an authenticated SMTP relay for delivery.","Receiving forwarded mail gives you no way to initiate that invitation. The app needs an outbound sender with permission to reach the intended recipients.","Email Sending is the outbound part of Cloudflare Email Service, in beta via Worker binding, REST or SMTP. Workers Free limits recipients to verified destination addresses in your account."],
      "Check the plan and sender domain before using Email Sending for invitations. Test with a verified destination and show a clear error if a recipient is ineligible.",
      ["A friend needs an invitation. How do you send a new email from the app?","Give it to Postfix. It lines up messages and passes them to an SMTP server after signing in.","An inbox takes mail in. Who can carry a new invitation out to your friend?","Cloudflare Email Service offers Email Sending in beta through a Worker binding, REST or SMTP. Workers Free can reach only verified addresses on your account."],
      "Check the plan and sending domain for Email Sending. Try a verified address. If another friend can’t get mail, show why.",
      "email-service/",
      "outbound invitation transactional email sendmail"
    ],
    [
      "Browser Run",
      "Headless Chrome and Playwright",
      ["The download page returns HTTP 200. On a narrow phone the Install button is underneath the footer.","Run npx playwright test on Linux with a 360-pixel viewport. Have Chrome load the page, try the button and take a screenshot.","curl can tell you the HTML arrived, yet only a browser lays out the finished page. To check after every release, keep a browser ready for the test script.","Browser Run, formerly Browser Rendering, runs headless Chrome remotely. Use a quick action for a screenshot or a browser session for a sequence of Playwright interactions."],
      "After deployment use Browser Run at 360 pixels wide. Verify the Install button is visible and clickable, check its target and save a screenshot.",
      ["The site loads, but the bottom of the page covers the Install button.","Run npx playwright test with a narrow Chrome window. Try the button and take a screenshot.","curl can find the word Install even when your finger can’t reach it. Can you test in a real browser after each update?","Browser Run, formerly Browser Rendering, runs Chrome for you. A quick action can take a picture. A Playwright session can also try the button."],
      "Use Browser Run after a push. At 360 pixels wide, try Install, check where it goes and save a screenshot.",
      "browser-run/",
      "browser rendering screenshot PDF Puppeteer CDP testing"
    ],
    [
      "Workers AI",
      "A GPU model server called over RPC",
      ["How can the book app turn each paragraph into a list of numbers representing its meaning?","Run an embedding model in a Python service on a Linux GPU machine. Send the paragraph to the service and save the returned vector with its paragraph ID.","Most days the GPU sits idle, then a new edition needs thousands of calls. Rent the calculation per request and leave the model loaded elsewhere.","Workers AI runs supported models on Cloudflare GPUs. Your Worker or other client selects an embedding model, sends text and stores the returned vectors."],
      "Use one Workers AI embedding model for both passages and queries. Record the model name and vector length with each batch so incompatible vectors never mix.",
      ["You want a short list of numbers that captures what a paragraph means.","Run a model in Python on a Linux machine with a GPU. Save the numbers beside each paragraph ID.","The machine might sit idle for months before it reads a whole book on Tuesday. Can you use one just for Tuesday?","Workers AI runs supported models on Cloudflare’s GPUs. Choose the model, send the words and save the numbers it gives back."],
      "Use the same Workers AI model for the book and the question. Save its name and how many numbers it returns with each batch.",
      "workers-ai/",
      "inference embeddings text model machine learning GPU"
    ],
    [
      "AI Gateway",
      "A reverse proxy for model APIs",
      ["A slow model makes three apps retry at once. Which app ran up the bill, and how many times did it ask?","Put an nginx reverse proxy in front of the model APIs. Count requests by app, record response times and limit how often each app can call.","If both the proxy and each app retry, a single question multiplies into many paid calls. Pick one place to count attempts, stop retries and choose a fallback.","AI Gateway can meter usage, rate-limit calls, retry, cache or switch models. Disable request and response body logging for private prompts while retaining usage metadata."],
      "Route model calls through AI Gateway with one bounded retry policy. Disable payload logging and confirm the logs contain usage counts without prompt or response text.",
      ["The model stops answering. Three apps keep trying and the bill keeps rising.","Use nginx to count calls by app, time the replies and slow down the busiest app.","If the app tries three times and the server also tries three times, how many calls did you just pay for?","AI Gateway can count calls, slow them down, retry, reuse answers or switch models. Turn off message logging to count requests without saving what people said."],
      "Set one retry limit in AI Gateway. Turn off payload logs. Check that counts remain and the questions and answers are gone.",
      "ai-gateway/",
      "proxy model providers token cost inference fallback rate limits"
    ],
    [
      "Vectorize",
      "A FAISS nearest-neighbor index",
      ["Someone searches the book for “getting steeper”. The paragraph they want says “increasing slope”.","On Linux, turn each paragraph and question into vectors using one model. Load the paragraphs into FAISS and ask for the five closest matches to each question.","Scanning every paragraph per query gets slow, and maintaining an index on every server means updating each copy. Share one index that returns IDs for the closest matches.","Vectorize stores and searches vectors you supply. Your code embeds the question, then uses the returned IDs to fetch the actual paragraphs from a store such as D1."],
      "Index paragraph vectors by stable ID in Vectorize. Embed “getting steeper” with the same model and fetch the top five passages from D1 to check relevance.",
      ["You search for “getting steeper.” The book says “increasing slope.” A word search misses it.","Use one model to turn each paragraph and your question into lists of numbers. Ask FAISS on Linux for the five closest lists.","Scanning a whole book takes time. Can several computers share one lookup table that returns page IDs?","Vectorize stores those lists, called vectors, and finds nearby ones. You still make the question vector and use the matching IDs to read the words in D1."],
      "Store passage vectors in Vectorize. Use the same model for questions. Read the five closest passages from D1.",
      "vectorize/",
      "vector search embedding similarity semantic search KNN ANN"
    ],
    [
      "AI Search",
      "A document crawler, indexer and search service",
      ["A player asks “How do I get back home?” The instructions live somewhere in a growing set of game manuals.","On Linux, extract the text, split it by heading and build a search index with links back to each page. Run a script after every edit to refresh it.","One renamed page can leave stale passages in the results. Make one service responsible for following the collection, updating its index and returning relevant sections.","AI Search indexes uploaded documents, a website or a connected R2 bucket and accepts natural-language questions. For external sources, allow time for changes to sync."],
      "Connect the published R2 manuals to AI Search. Link each hit to its source and verify an edited travel instruction replaces the old one after sync.",
      ["You’re lost in the game. Now you can’t find the page that tells you how to get home.","Split the manual at each heading. Make a search index with a link to each page. Update it after edits.","If someone moves a page, an old link may send you in circles. Can the search tool check the pages again for you?","AI Search can read uploaded files, a website or an R2 bucket. Ask a question in ordinary words to find passages. Edits can take time to show up."],
      "Give AI Search the published manuals in R2. Link results to the right pages. After the next sync, check that revised directions appear.",
      "ai-search/",
      "RAG retrieval AutoRAG semantic documents knowledge base crawler"
    ],
    [
      "Web Search API",
      "curl and diff for watching public pages",
      ["Did the vendor change its release instructions this morning? Yesterday’s copy of the manual cannot tell you.","Keep a list of vendor pages, download them with curl and use diff to spot changes.","The new announcement may live at a URL you have never seen. Ask a public search index for candidate pages, then read the original before drawing a conclusion.","Web Search API goes through AI Gateway and returns titles, links and descriptions. Fetch the vendor’s page separately for the full instructions."],
      "Use Web Search API to locate the latest vendor release notes. Open the original, verify its date and link the exact section that changed.",
      ["Did the company move that button this morning? Yesterday’s guide can’t tell you.","Keep a list of pages. Get each page with curl and use diff to spot changes.","A brand-new page won’t be on yesterday’s list. Where else could you look for links?","The Web Search API uses AI Gateway to return titles, links and short descriptions. Read the page itself. A short description can miss a word like “never.”"],
      "Find the latest release notes with the Web Search API. Read the company’s page, check the date and link to the change.",
      "web-search/",
      "internet search engine web results curl jq live information"
    ],
    [
      "Agents SDK",
      "A daemon with SQLite, timers and live clients",
      ["Two people follow the same Ancestral release. After a phone reconnects, both should see which checks passed and when to try the next one.","Run a small Linux daemon per project. Store checks in SQLite, set a timer for the next poll and send changes over WebSockets.","Now a process restart loses the timer and every client needs to find the correct project again. Give each project a stable address with saved state and scheduled work.","The Agents SDK runs each agent on a Durable Object and provides state, scheduling, tools and live connections. Add a model if the agent needs to choose its next action."],
      "Create one Agents SDK instance per project. Persist release checks and the next check time, then verify two reconnecting clients see the same history.",
      ["Jason sees that a check passed. Ramya opens her phone and sees it still running.","Give each project a program with a SQLite file, a timer and a WebSocket for each phone.","If the program stops, the timer disappears. How do both phones find the project again and see the same result?","The Agents SDK gives each agent a Durable Object with stored data, jobs, tools and live connections. Add a model if you want help choosing the next step."],
      "Give each project its own Agents SDK instance. Save the check results and the next run time. Reconnect both phones and compare their screens.",
      "agents/",
      "agent memory durable state scheduling tool calling WebSockets"
    ],
    [
      "Sandboxes · Linux containers",
      "A disposable Linux container with exec()",
      ["A generated music project comes with a Makefile and a native program that turns notes into a PDF. You want just the score back.","Build a Linux image with the compiler and music tools. Run each build in a fresh container with networking off and copy out the requested file.","A fresh directory alone still exposes the build machine’s environment. Give each job its own short-lived Linux environment, limit what it can reach and inspect what comes out.","Cloudflare Sandboxes can start a Linux container from your image and run commands through exec(). Keep credentials outside, limit network access and validate the exported file."],
      "Give each score build a fresh Linux sandbox with tools preinstalled and Internet disabled. Enforce a timeout, validate the PDF and export only that file.",
      ["A Makefile promises to turn a song into a PDF. How do you keep the rest of your computer out of reach?","Pack the music tools in a Linux image. Start a fresh container with the network off, run make and take out the score.","A new folder still shares your machine. Could each job get its own space and return only the finished file?","Cloudflare Sandboxes runs a Linux container from your image and can use exec() to run commands. Keep keys outside, turn off network access and check the PDF before keeping it."],
      "Give each build a fresh Linux sandbox with the tools it needs. Set a short time limit and no internet access. Check the PDF and keep only that file.",
      "sandbox/",
      "Sandbox SDK native binaries shell container image isolated environment Docker"
    ],
    [
      "Dynamic Workers",
      "A separate script interpreter per job",
      ["A player wants a custom scoring rule for a round of foosball. The rule needs the goals and the clock, with no access to the rest of the save.","Start a separate JavaScript interpreter for the rule. Pipe in a copy of the match data and read back a number.","A new process can still inherit files, credentials and network access. Load the rule in an isolated runtime and explicitly give it only the inputs and operations it needs.","Dynamic Workers load JavaScript, Python or WebAssembly at runtime in a separate Worker. Set globalOutbound to null to block direct network calls, and use a Linux container for native binaries."],
      "Run each scoring rule in a Dynamic Worker with globalOutbound set to null. Pass only a match snapshot, bound CPU use and reject scores outside the allowed range.",
      ["A player brings a new foosball rule. It needs the goals and clock. Does it need the family address book?","Start a separate interpreter. Send a copy of the match and ask for a number back.","A new process might still have keys and network access. How do you let the rule see only the score and clock?","Dynamic Workers can load JavaScript, Python or Wasm in a separate Worker. Set globalOutbound to null to stop direct calls out. Use a Linux container for native tools."],
      "Run the rule in a Dynamic Worker with globalOutbound set to null. Give it only the match data it needs. Limit CPU time and check the number it returns.",
      "dynamic-workers/",
      "untrusted scripts isolates runtime loader Python Wasm JavaScript egress"
    ],
    [
      "DNS · Zone",
      "BIND named and its zone file",
      ["Give every phone one address for app downloads even when you move the files to a new machine.","Put the server’s IP and downloads.ld0.org in /etc/hosts on a Linux machine. Try getent hosts downloads.ld0.org.","That fixes one machine. Give the whole internet one place to ask who controls this name and what its address is.","DNS is the lookup system and a zone is the part of the naming tree you manage together. Change one A record in Cloudflare DNS and other machines pick up the new address as cached answers expire."],
      "Add a downloads hostname in the ld0.org zone. Preserve all existing mail records.",
      ["You moved the download server. Why are phones still going to the old one?","Put the new address beside downloads.ld0.org in /etc/hosts. That fixes this computer.","The phone never reads your computer’s file. Where can every phone ask for the new address?","DNS answers those questions. A zone holds the names you control. Change the A record in Cloudflare DNS and give old answers time to expire."],
      "Add the downloads name in the ld0.org zone. Leave mail records alone.",
      "dns/zone-setups/",
      "dig getent /etc/hosts A AAAA CNAME MX TTL nameserver hostname"
    ],
    [
      "Proxy status · Origin",
      "nginx proxy_pass to an upstream",
      ["You want people to download music through a front server while mail still goes straight to the mail machine.","Point the music hostname at nginx and use proxy_pass to fetch tracks from a private file server. Give the mail hostname its own address.","You now maintain a public web server just to forward requests. Could the service that answers address lookups choose which hosts get a middleman?","Cloudflare’s Proxy status does that per record. Orange sends supported web traffic through Cloudflare to the origin, the server with the files, while gray gives clients a direct DNS answer."],
      "Proxy the website through Cloudflare, keep the mail host DNS only and check both with dig.",
      ["You want a middleman for music, while mail should go straight to the mail server.","Point the music address to nginx. Use proxy_pass to fetch songs from the machine behind it.","That leaves you in charge of another machine. Could the address book send listeners to a service that does the job for you?","Cloudflare’s orange cloud sends web requests through Cloudflare to the original server when needed. The gray cloud gives out the direct address, useful for mail."],
      "Proxy the website. Leave the mail host on DNS only. Check both addresses with dig.",
      "dns/proxy-status/",
      "orange cloud gray grey DNS only proxied reverse proxy dig mail"
    ],
    [
      "Full (strict) TLS",
      "nginx proxy_ssl_verify on",
      ["The browser shows a padlock when downloading a build. How do you know the front server got the file from the right machine?","Use HTTPS for the upstream in nginx. Set proxy_ssl_verify on, configure a trusted CA bundle and match the certificate to the upstream hostname.","Encrypting the browser connection covers only the first hop. The middleman must check who answers on the second one too.","Cloudflare Full (strict) TLS checks the origin certificate’s name, dates and issuer on the second HTTPS connection. An expired certificate can stop downloads."],
      "Verify the origin certificate before enabling Full (strict), then test the HTTPS path and redirect HTTP.",
      ["The phone shows a padlock. Who checks the next connection, from Cloudflare to your server?","Tell nginx to use HTTPS for the next hop. Turn on proxy_ssl_verify. Set the expected name and trusted issuers.","Each part of the trip needs its own check. Otherwise the wrong machine might answer the second call.","Full (strict) TLS has Cloudflare check the name, dates and issuer on the original server’s certificate. An expired certificate stops the request."],
      "Check the server certificate. Enable Full (strict). Try HTTPS and check that HTTP sends you to HTTPS.",
      "ssl/origin-configuration/ssl-modes/full-strict/",
      "ssl certificate HTTPS CA origin nginx proxy_ssl_verify"
    ],
    [
      "CDN · Cache Rules",
      "Varnish or nginx proxy_cache",
      ["Everyone in Seoul downloads the same large game build from Texas. Only the tiny file naming today’s build changes every day.","Use nginx proxy_cache near the players. Reuse each versioned file and fetch the current release list fresh.","A copy in one city helps one city. You need many nearby copies and a rule about which answers may get old.","Cloudflare’s CDN stores copies near users. Cache Rules decide which responses qualify and how long they stay fresh, so keep changing manifests and private data out of the shared cache."],
      "Cache versioned APKs aggressively. Bypass caching for the current update manifest and private responses.",
      ["Seoul keeps asking Texas for the same large game. Only the small list of latest builds changes tomorrow.","Use nginx proxy_cache in Seoul. Keep the numbered game file and get a fresh list when needed.","What about London? Can you use one rule to decide what’s worth keeping near players everywhere?","Cloudflare’s CDN provides nearby copies. Cache Rules can keep numbered builds for a long time and skip private replies and the changing list."],
      "Cache versioned APKs for a long time. Skip the cache for the latest update list and private replies.",
      "cache/how-to/cache-rules/",
      "TTL stale Varnish cache-control bypass APK purge"
    ],
    [
      "Single Redirects",
      "nginx return 301",
      ["An old bookmark points to /get. You want the browser to show /downloads instead and keep the chosen language.","Put return 301 /downloads$is_args$args inside nginx’s exact /get location. Check the Location header with curl -I.","Keeping an old server around just to say where the new page lives is expensive. Answer before the request travels there.","Single Redirects sends a redirect at Cloudflare’s edge for a matching proxied URL. Enable query preservation and the browser follows the new address with its language setting."],
      "Redirect /get to /downloads with Single Redirects. Preserve the query string and check the Location header for a language parameter.",
      ["You sent the family a link to /get, then moved the page to /downloads.","Have nginx reply with return 301 /downloads$is_args$args. The browser follows the new address and takes the language choice along.","Do you need the old server just to tell people the page has moved?","Cloudflare Single Redirects can give the browser the new address right away. Turn on Preserve query string to keep choices like Chinese."],
      "Send /get to /downloads. Keep the query string. Check that the language choice survives the trip.",
      "rules/url-forwarding/single-redirects/",
      "301 302 Location URL forwarding nginx rewrite query string"
    ],
    [
      "Web Application Firewall (WAF)",
      "ModSecurity in front of nginx",
      ["A public download URL needs only GET and HEAD. Other request methods still reach the app.","Have nginx check the path and method before forwarding. For this path, return 405 for any method outside that pair.","Repeat this on six servers and the seventh can miss the rule. Put a shared request inspection step in front of them.","The Cloudflare Web Application Firewall (WAF) can block a request by path and method with a custom rule. Managed rules cover common threats, while your app still checks permissions."],
      "Block unexpected methods on the download endpoint while keeping HEAD and GET working.",
      ["A download link only needs to hand out files. What should happen if someone asks it to do something else?","Check the path and method in nginx. Allow GET and HEAD. Reply with 405 for other methods.","You set up six servers. Now a seventh arrives. Could you apply the rule once before requests reach any of them?","The Cloudflare WAF checks requests on the way in. Custom rules can block the wrong methods. Managed rules catch common problems. The app still checks who has permission."],
      "Allow GET and HEAD on the download path. Block other methods just on that path.",
      "waf/",
      "HTTP method HEAD GET security filtering ModSecurity custom managed"
    ],
    [
      "Rate limiting rules",
      "nginx limit_req and limit_req_zone",
      ["A broken phone retries sign-in hundreds of times a minute. Each try can send another text.","Use nginx limit_req_zone with a client IP as the key and limit_req on the sign-in path. Allow a small burst for ordinary retries.","The retry storm still consumes your bandwidth. Move the counter closer to the caller and decide how to treat several people behind one router.","Cloudflare rate limiting rules count matching requests over a time window and can block excess attempts. Keep exact billing limits in the app because distributed counts can lag."],
      "Rate-limit bursts of login attempts by IP. Allow for legitimate users behind a shared NAT.",
      ["One phone keeps asking for a login code. Every text costs money.","Use nginx limit_req to count requests from each IP address. Allow a small burst.","The requests still reach your server. Could you count them sooner? A whole family may share one IP address.","Cloudflare rate limiting rules count matching requests over time and can block extras. Counts can lag. Have the app keep track of exact spending limits."],
      "Limit bursts of login attempts by IP address. Account for families that share one public address.",
      "waf/rate-limiting-rules/",
      "limit_req_zone throttle burst NAT abuse 429 quota"
    ],
    [
      "Turnstile",
      "CAPTCHA plus a server-side verification call",
      ["You open sign-up to the public and wake up to a thousand fake accounts.","Show a challenge in the form. Have the Linux backend check the answer against a one-use value stored in the session before creating an account.","Now you maintain a puzzle that strangers practice solving. Let a specialist issue a short-lived receipt your backend can check independently.","Turnstile’s widget issues a single-use token valid for five minutes. Verify it with Siteverify on the server and check hostname and action before proceeding with the usual identity checks."],
      "Validate each Turnstile token once with Siteverify on the backend. Require success, expected hostname and action before processing sign-up.",
      ["You open sign-up before bed. By morning you have a thousand new friends with the same name.","Make a puzzle. Store its answer in the session. Check it once before creating an account.","Could another service handle the puzzle and give your server a ticket to check?","A Turnstile ticket works once and lasts five minutes. Ask Siteverify to check it. Check the hostname and action too. You still need to find out who the person is."],
      "Add Turnstile to public sign-up. Check success, hostname and the expected action on the server.",
      "turnstile/get-started/server-side-validation/",
      "CAPTCHA bot form signup token Siteverify challenge"
    ],
    [
      "Cloudflare Access",
      "nginx auth_request plus an identity provider",
      ["Only three family members should reach the release dashboard. The build viewer and the log viewer are separate apps.","Put nginx in front of both. Have auth_request ask one sign-in service whether this person may enter.","Every new tool needs the same guard, and a direct link to a backend can skip it. Make each app require proof the shared guard admitted this request.","Cloudflare Access checks identity against policy and issues an application token. Validate it at the origin and keep decisions like who can publish inside the app."],
      "Restrict the release dashboard to approved accounts with Cloudflare Access. Verify the application token at the origin and confirm direct requests without it fail.",
      ["Only three people need the release tools. Do they need a separate login screen for every tool?","Put nginx in front. Use auth_request to ask one service who can come in.","What if someone goes straight to the server? The server needs to check a signed pass even then.","Cloudflare Access checks the visitor and your rules. It issues a pass. The original server checks that pass. The app decides who can publish a release."],
      "Require Access for approved dashboard accounts. Check the pass at the server and test a visit without one.",
      "cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/",
      "login auth proxy private password sign-in SSO identity provider Zero Trust JWT"
    ],
    [
      "Cloudflare Tunnel · cloudflared",
      "ssh -R managed by systemd",
      ["You want to check a dashboard running on a home machine from the airport. Your router won’t accept new inbound connections.","From home, run ssh -N -R 9000:localhost:8080 relay. The relay can now reach your dashboard on its own loopback port 9000.","The home machine can call out, so keep that direction. Delegate the public relay and have a local daemon reconnect when the link drops.","Cloudflare Tunnel provides the route and cloudflared maintains outbound connections from your machine. Add Access for a private dashboard and keep the host awake."],
      "Expose localhost port 8080 through Tunnel and require Access before anyone can reach the admin panel.",
      ["You’re at the airport. The dashboard is at home and the router blocks calls coming in.","From home, run ssh -N -R 9000:localhost:8080 relay. Port 9000 on the relay now reaches port 8080 at home.","Your home computer can call out. Can a small program keep that connection open while someone else runs the relay?","Cloudflare Tunnel gives you a route. The cloudflared program keeps connections open from home. Put Access on the dashboard and keep the home computer awake."],
      "Connect the Tunnel to port 8080 on localhost. Require Access for the admin panel.",
      "tunnel/",
      "ssh -R reverse tunnel NAT localhost port forwarding systemd outbound"
    ],
    [
      "Load Balancing",
      "HAProxy with health checks",
      ["The main download server has stopped answering. A second machine already has the same signed builds.","Configure HAProxy to probe /health on both machines and mark the second one as a backup. Forward new requests there if the first fails.","Now the one machine running HAProxy can take down both downloads. Move the checks and choice of destination out to several locations.","Cloudflare Load Balancing monitors endpoints and steers requests between pools according to health and policy. You still have to keep both sets of files in sync."],
      "Probe /health on both origins and fail over if the primary goes down.",
      ["The main download server stops working. The spare has all the files. How do you send people there?","Tell HAProxy to check /health and use the spare when the main server fails.","HAProxy can fail too. Can several places check the servers and send people to one that works?","Cloudflare Load Balancing checks groups of servers and chooses a healthy one. You still need to put the same files on both servers."],
      "Check /health on both servers. Switch to the spare when the main server goes down.",
      "load-balancing/",
      "failover health checks HAProxy backup pool redundancy"
    ],
    [
      "Spectrum",
      "nginx stream for UDP or HAProxy in TCP mode",
      ["Your multiplayer server receives player movement as UDP packets. A regular website proxy expects HTTP requests.","Configure nginx stream with listen 9000 udp and forward packets to the game daemon. The client can keep speaking the same protocol.","The relay now absorbs every burst of game traffic on one network link. Move that relay onto a larger network that understands packets without needing URLs.","Cloudflare Spectrum proxies supported TCP connections or UDP flows to a listener. Check the plan and port first, especially for a custom game protocol."],
      "Check the Spectrum plan, protocol and port before proxying the existing UDP game server. Verify gameplay through the proxy.",
      ["A game sends a UDP packet that means “move left.” A web proxy expects a URL. What now?","Use nginx stream with listen 9000 udp to pass packets to the game server.","One relay can run out of room for a big crowd. Can a larger network pass the packets along?","Cloudflare Spectrum forwards TCP or UDP to a listening server. Check whether your plan includes the game’s port and protocol."],
      "Check the plan before putting the UDP game server behind Spectrum.",
      "spectrum/",
      "TCP UDP network L4 HAProxy stream port game DDoS"
    ],
    [
      "Cloudflare CLI · cf",
      "A command-line client for the control plane",
      ["Before changing ld0.org, list the records that already point at the download service.","A shell script can call the provider’s API with curl and filter each JSON page with jq.","Every new resource needs another endpoint, another set of arguments and another script. Give those operations consistent command names and help text.","The Cloudflare CLI, cf, covers account resources and app development. Try cf dns records list --zone ld0.org and check for additional pages."],
      "Identify the project’s configured CLI and account, then list DNS records for ld0.org across all pages. Report proposed changes without applying them.",
      ["Before you move any downloads, where do the names point today?","Use curl to ask the API and jq to sort through the answer. Repeat for every page.","You could end up writing a script just to find all your other scripts. Can you use one command instead?","Cloudflare’s command-line tool is called cf. Try cf dns records list --zone ld0.org. Look for extra pages of results."],
      "Check the tool and account. Read every page of DNS records for ld0.org. Show the plan before changing anything.",
      "cf/get-started/resources/",
      "curl jq shell terminal zones cf dns records list command line API"
    ],
    [
      "Wrangler",
      "make, a dev server and deployment scripts",
      ["You changed the update endpoint. You want to try it locally and then publish the same code to a test address.","Give a Makefile three targets. Run a local HTTP server with make dev, publish with make deploy and watch logs with make tail.","An ordinary server can behave differently from the hosted runtime. Have one tool read the project configuration and reproduce the target APIs locally.","Wrangler is a CLI for Workers projects. Use npx wrangler dev to test locally, wrangler deploy to publish and wrangler tail to inspect live requests."],
      "Run npx wrangler dev for local testing, then deploy with Wrangler to staging and verify the response.",
      ["You fixed the Update button. How do you try it before anyone else does?","Make three commands. Have dev run a server, deploy send the code and tail show what happened.","Your laptop might be missing features that the real service has. Is there a tool that reads the same settings as the live app?","Wrangler reads your Worker’s settings. Use npx wrangler dev to try it, wrangler deploy to send it and wrangler tail to watch it run."],
      "Run npx wrangler dev and test locally. Use Wrangler to deploy to the test site. Check the reply.",
      "workers/wrangler/",
      "make command line CLI wrangler.toml wrangler.jsonc server localhost dev deploy tail"
    ],
    [
      "Workers Builds",
      "Git post-receive hook plus make",
      ["You pushed a fix to master from a phone. The site still runs yesterday’s code because the build laptop is closed.","On a Git server, let a post-receive hook check out the pushed commit and run make test && make deploy for master.","That works as long as someone maintains the build machine. Have a hosted runner listen for a push, check out the exact commit and record the result.","Workers Builds connects a Git repository to a Worker. Choose the production branch, project directory and commands, then verify the live commit after the build."],
      "Configure Workers Builds for the master branch and the app’s root directory. Include the Git SHA in the version endpoint and verify it after deployment.",
      ["You push a fix from your phone. Your laptop is asleep. Who builds the update?","A Git hook watches master. It checks out the change and runs make test && make deploy.","Now you need to look after a build computer. Could a service run those commands and keep the results?","Workers Builds watches a Git branch. It runs your build and deploy commands in the folder you choose. Check which commit is actually live afterward."],
      "Build from GitHub master. Have the version page show the Git SHA. Check it after each release.",
      "workers/ci-cd/builds/",
      "GitHub GitLab CI CD continuous integration git push deployment hook master"
    ],
    [
      "Wrangler environments",
      "Separate systemd units and config files",
      ["You need to test saving a fake family profile without putting it into the live game.","Run two systemd units from the same binary. Give each its own EnvironmentFile, database and service account.","Changing only the hostname can leave both processes writing to the same database. Make one explicit choice select the whole set of resources.","Wrangler environments define named deployment targets in one config. Use --env staging and give that target separate database and bucket bindings plus its own secrets."],
      "Give staging a separate database, bucket and credentials. Check the target before deploying with --env staging.",
      ["You make a test family named Potato. How do you keep them out of the real family album?","Run two systemd services with the same program. Give each one its own settings, database and keys.","Two different addresses can still lead to the same database. How do you choose all the test resources together?","Use --env staging to pick a Wrangler environment. Give it a separate database, bucket and secrets so test photos stay in the test album."],
      "Give staging its own database, bucket and keys. Check the target before you deploy with --env staging.",
      "workers/wrangler/environments/",
      "staging production dev testing config env EnvironmentFile bindings"
    ],
    [
      "Workers Secrets",
      "systemd LoadCredential or protected environment variables",
      ["The music service needs an API key. Anyone with a copy of the phone app can inspect the files you ship.","Keep the key on the Linux server with systemd LoadCredential. Have the backend read it from its credentials directory and make the API call.","Your hosted code has no machine where you can install that file. Supply the value separately from the source whenever the service runs.","Workers Secrets stores encrypted values and exposes them to server code as bindings. Set one with npx wrangler secret put MUSIC_KEY and read env.MUSIC_KEY in the Worker."],
      "Configure the upstream API key with npx wrangler secret put MUSIC_KEY for the intended environment. Keep the value out of Git, phone bundles and logs.",
      ["The music service needs a key. How do you keep it off every player’s phone?","Use systemd LoadCredential to keep it on the server. The server reads the key and calls the music service.","When a host runs your code, where can you put a private file that only the running program needs?","Workers Secrets stores the key in encrypted form. Set it with npx wrangler secret put MUSIC_KEY. Read env.MUSIC_KEY in the Worker and keep it out of replies."],
      "Use npx wrangler secret put MUSIC_KEY in the right environment. Keep the key out of Git, phones and logs.",
      "workers/configuration/secrets/",
      "secret put API key credentials environment variable sensitive token systemd"
    ],
    [
      "Compatibility date and flags",
      "Feature-test macros like _POSIX_C_SOURCE",
      ["A platform fixes URL parsing. Your old download links accidentally depend on the previous behavior.","On Linux, cc -D_POSIX_C_SOURCE=200809L links.c selects which interfaces the headers expose. Rerun the link tests when changing that choice.","A hosted runtime updates underneath you. Ask for the behavior your tests cover and a way to try one change at a time.","A Worker’s compatibility_date selects the default API behaviors for that date. Compatibility flags override individual changes while Cloudflare keeps updating the runtime."],
      "Pin compatibility_date in source control and run regression tests before advancing it.",
      ["A strange URL worked yesterday. Today the host fixed a bug your code relied on.","On Linux, choose interfaces when you compile with _POSIX_C_SOURCE=200809L. Test again when you change it.","The host updates its software while you sleep. Can you try one change at a time?","A Worker’s compatibility date chooses the usual behavior for that date. Flags let you switch individual changes on or off while Cloudflare keeps the engine up to date."],
      "Save the date in the repository. Run the tests for existing features before moving it forward.",
      "workers/configuration/compatibility-dates/",
      "compatibility_date compatibility_flags API behavior pin upgrade POSIX regression"
    ],
    [
      "Worker versions and deployments",
      "Release directories and a current symlink",
      ["Two people publish the same evening. Both see a successful upload, yet phones show different release numbers.","Store each build in a directory named after its Git commit. Check readlink current to see which directory actually serves requests.","An upload creates a candidate. To explain what people receive, record separately which candidates get traffic and in what proportions.","A Worker version captures code and configuration. A deployment assigns traffic to one or two versions, so compare that assignment with what /version returns."],
      "Report the Git SHA, uploaded version ID, active deployment and version returned by the public endpoint.",
      ["Two people upload builds. Both see a green check. Why do their phones show different versions?","Put builds in folders named after Git commits. Run readlink current to see which folder is in use.","A folder only proves the files are there. Where can you check which version gets each visit?","A Worker version holds code and settings. A deployment sends visits to one or two versions. Check the deployment and ask the live /version address too."],
      "Report the Git SHA, uploaded version ID, active deployment and version returned by the public address.",
      "workers/versions-and-deployments/",
      "rollback release conflict git race condition version ID SHA symlink current traffic"
    ],
    [
      "Gradual deployments",
      "Weighted nginx upstreams",
      ["A new music player works on your phone. You want to catch failures before everyone gets the new backend.","Run both releases behind nginx. Give the old upstream weight 95 and the new one weight 5, then compare their error rates.","One good request proves little. Shift a small share of real requests first and make sure both releases can read the same saved playlists.","Gradual deployments split traffic between two Worker versions. Raise the new version’s share as results come in, or send traffic back if failures climb."],
      "Send 5% of traffic to the new version, compare error rates and increase the share if healthy.",
      ["The new player works on your phone. That’s a sample size of one. How do you try it with a few more people?","Put both builds behind nginx. Give the old one a weight of 95 and the new one 5.","Watch for errors before turning up the new share. Both versions still have to read the same saved songs.","Gradual deployments split requests between two Worker versions. You can raise the new version’s share if things go well and lower it if problems show up."],
      "Start with 5% on the new version. Compare error rates. Increase the share only if it looks healthy.",
      "workers/versions-and-deployments/gradual-deployments/",
      "canary weighted nginx upstream rollout traffic percentage split"
    ],
    [
      "Rollbacks",
      "Repoint the current release symlink",
      ["The new login service crashes every time someone opens Ancestral. Yesterday’s release worked.","Keep the previous release directory, point the current symlink back to it and reload the service.","Yesterday’s executable may expect a column you removed this morning. Check the old code against today’s data and dependencies before sending it requests.","A Workers rollback routes traffic to an eligible earlier version. Data writes and schema changes remain, and a deleted resource can prevent the rollback."],
      "Check schema compatibility, roll back to the last known good version and verify the live endpoint.",
      ["The new login screen crashes. Yesterday you could play. Can you go back?","Point the current link at the old folder and reload the service.","What if the old code asks for a database column you removed this morning? Check what it needs first.","Workers Rollbacks can send visits to an eligible earlier version. Missing resources can block a rollback. The database keeps any changes you made."],
      "Check the tables and other resources the old version needs. Roll back to the last good version and test the live address.",
      "workers/versions-and-deployments/rollbacks/",
      "revert undo deployment previous version symlink database migration schema"
    ],
    [
      "Workers Logs",
      "journald and journalctl",
      ["Someone reports a failed update at 2 a.m. You were asleep and need to see what happened.","Write a request ID, release and error code to the system journal. Later run journalctl -u updates --since today.","A request can run on any machine, and you cannot predict which journal to open. Send the records to one searchable place with a retention policy.","Workers Logs collects invocation details, application messages and exceptions when enabled. Sampling can omit requests, and retention limits how far back you can search."],
      "Capture failed updates in Workers Logs with a request ID, release SHA and error code. Exclude tokens and personal data and check retention.",
      ["An update failed at two in the morning. How do you find out why after breakfast?","Write the request ID, build and error in the journal. Run journalctl -u updates --since today.","Which machine got that request? Can you collect the records in one place before they disappear?","When enabled, Workers Logs collects calls, messages and crashes. Sampling can skip some entries. Old records expire."],
      "Log the request ID, release SHA and error code when an update fails. Leave out tokens and personal details.",
      "workers/observability/logs/workers-logs/",
      "syslog logs errors debug grep journald journalctl history retention sampling"
    ],
    [
      "Real-time logs · wrangler tail",
      "tail -f or journalctl -f",
      ["You can make a song download fail by tapping Replay twice. You want to watch the next attempt as it happens.","Run journalctl -fu music on the server. Tap Replay and match the new error to the request ID.","Your next tap may land on a different machine. Subscribe to live events for the service across its machines.","Real-time logs stream live Worker events with npx wrangler tail even when stored logs are off. Busy services may sample the stream."],
      "Run npx wrangler tail while reproducing the failed download and identify the error for that request ID.",
      ["You tap Replay twice and the music stops. What did the server see?","Run journalctl -fu music. Tap twice. Match the latest error to a request ID.","The next tap might reach a different computer. Can you listen to the whole service at once?","Run npx wrangler tail for live logs even if stored logs are off. A busy service may skip some messages."],
      "Run npx wrangler tail. Repeat the failed download and match the error to a request ID.",
      "workers/observability/logs/real-time-logs/",
      "live stream tail -f journalctl -f debug console events"
    ],
    [
      "Workers Traces",
      "Distributed timing spans like an RPC profiler",
      ["Sign-in takes four seconds. Is the delay in the database, the mail provider or your own code?","Pass a request ID through each service. Use a monotonic clock to log the start and duration of each operation.","Two calls can overlap, so adding their durations can exaggerate the wait. Link each operation to its parent and draw the timings together.","Workers Traces displays those timed operations as spans on one request timeline. Follow the slow branch to see which call kept the phone waiting."],
      "Trace one slow sign-in and separate database latency from the time spent waiting for the email provider.",
      ["Signing in takes four seconds. Is the wait in the database or the mail service?","Give the request an ID and time each job with a steady clock.","If two jobs run at once, adding their times counts some seconds twice. Draw them on one timeline instead.","Workers Traces shows timed pieces of work called spans on the same timeline. Look for the one that kept the phone waiting."],
      "Trace a slow login. Separate database time from time spent waiting for the email service.",
      "workers/observability/traces/",
      "trace span profile latency waterfall timing RPC distributed performance slow"
    ],
    [
      "Workers metrics and analytics",
      "sar and aggregated access logs",
      ["The update service threw twice as many errors after lunch. Did it get worse or just busier?","Use awk to count requests and failures by minute in the access log. Compare the failure fraction with CPU data from sar.","Raw totals hide changes in traffic. Combine the same measurements across machines and line up equal periods before and after the release.","Workers metrics show invocations, errors and CPU time for one Worker. Zone analytics covers Workers traffic across a domain, which helps distinguish a broad spike from one service’s regression."],
      "Compare CPU time, request volume and failures before and after the latest deployment.",
      ["Errors doubled after lunch. Did the number of players double too?","Use awk to count requests and failures by the minute. Divide to get the failure rate. Check CPU use with sar.","One computer sees only part of the story. Add up counts across all of them for equal spans before and after the change.","Workers metrics shows calls, errors and CPU time for one Worker. Zone analytics shows traffic across the domain. Compare the two to see what changed."],
      "Compare CPU time, the number of requests and failures before and after the release.",
      "workers/observability/metrics-and-analytics/",
      "sar awk dashboard graphs CPU time errors requests volume rate monitoring"
    ],
    [
      "Workers Analytics Engine",
      "An application event log queried with SQL",
      ["Which Ancestral build fails most often on Android? A site-wide error rate hides that answer.","Insert one row per download result into a Linux database. Use SELECT build, avg(failed) FROM downloads GROUP BY build with failed stored as zero or one.","The release list grows every week and reporting queries compete with gameplay. Put these events in a separate store that accepts new labels without a schema change for each build.","Workers Analytics Engine accepts custom events through writeDataPoint() and supports SQL queries. Group by platform and build, weighting sampled results with _sample_interval."],
      "Record download outcomes by platform and version. Compare failure rates across builds using _sample_interval to weight sampled rows.",
      ["Downloads fail on one Android build. The average for the whole site looks fine.","Record the build for every try. Write 1 for failure and 0 for success. Group by build in SQL and average the numbers.","A big report can slow down the game. Can you send the records somewhere else and label them by build?","Workers Analytics Engine takes events through writeDataPoint(). Group by platform and build in SQL. When it saves a sample, use _sample_interval to count how many tries each row stands for."],
      "Record the platform, build and download result. Use _sample_interval to weight sampled rows and compare failure rates.",
      "analytics/analytics-engine/",
      "SQL custom events dimensions labels cardinality usage writeDataPoint sampling"
    ]
  ]
});
