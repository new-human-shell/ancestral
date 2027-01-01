/* Offline field guide. Pair each paragraph with its Grug reading so a
   language switch can keep the exact same place in either edition. */
'use strict';
window.FarmCloudflareBook=()=>({
  guide:[
    {
      title:['One carrot, two phones','One carrot. Two phones.'],
      body:[
        ['Luna and Mei pick the last carrot at the same instant. Both phones show a carrot. Who gets to keep it?',
         'One carrot left. Luna tap. Mei tap. Both phones say “mine.” Grug count two carrots. Grug grew one.'],
        ['On one Linux box, keep the garden in SQLite. Let each player try the same change. Award the carrot only to the player whose statement actually changed a row.',
         'One Linux box. One SQLite file. Ask box to take carrot only if carrot still there. Give carrot to person who changed row.'],
        ['<pre>UPDATE garden SET carrots = 0\nWHERE plot = 7 AND carrots = 1</pre>'],
        ['Now give each phone its own copy of the garden and try that perfectly good statement again.',
         'Grug want faster game. Give each phone own copy of garden. Same good code. Try again.'],
        ['<div data-cf-race></div>'],
        ['The crucial invention is a way to give a piece of the world a name and route every decision about it to one place. You can still let a thousand other gardens run independently.',
         'Give garden a name. Send both hands to same garden keeper. Next garden can have own keeper.'],
        ['Cloudflare calls that named coordinator a <strong>Durable Object</strong>. Its private storage can survive a restart. Its variables can disappear. The conditional update still matters. If you record an inventory too, change both records in one transaction.',
         'Cloudflare name for keeper is <strong>Durable Object</strong>. Memory go away when keeper sleep. Saved garden stay. Still need one careful update. If bag lives here too, move carrot from dirt to bag in one transaction.'],
        ['Already running one server with one database? You solved this with one SQL statement. Keep it. The extra machinery earns its keep when you want someone else to locate, start and reconnect those keepers.',
         'Already have one box with one good database? Stop there. Complexity bad. Hire keeper service when Grug tired of finding, starting and reconnecting keepers.'],
        ['<button type="button" data-cf-index>Look up a term or a problem</button>', '<button type="button" data-cf-index>Find weird word</button>']
      ],ids:[19,16,20]
    },
    {
      title:['1. Serve a file or run code?','1. File or tiny program?'],
      body:[
        ['Everyone gets the same drawing of a carrot. Everyone gets a different inventory. Can the server do less work on the first request?',
         'Same carrot picture for all. Different bag for each player. Why run bag code for picture?'],
        ['Tell nginx to read <code>/var/www/carrot.png</code>. Send <code>/bag</code> to a program that checks the player and reads their inventory.',
         'nginx hand out carrot.png from /var/www. For /bag, run program. Check player. Read bag.'],
        ['Now imagine renting only the interesting part of that machine. Give the host a directory and a function. Let it accept connections and hand you a request only when a file alone cannot answer it.',
         'Grug give host folder and one function. Host handle sockets. File enough? Send file. Need answer? Call function.'],
        ['<pre>fetch(request, env) {\n  return readBag(request, env.DB)\n}</pre>'],
        ['That directory is <strong>Workers Static Assets</strong>. The function is a <strong>Worker</strong> entry point. <code>readBag</code> is your code. The host hands it a database handle through a <strong>binding</strong> named DB. A plain setting like a town name can be a <code>vars</code> value.',
         'Folder called <strong>Workers Static Assets</strong>. Program called <strong>Worker</strong>. Grug write readBag. Host hand it database through <strong>binding</strong> called DB. Town name just text. Put in vars.'],
        ['Two requests can reach different copies of the function. Would an inventory stored in a global variable survive that trip?',
         'Next request might find different copy of function. Where bag go if Grug kept bag in global variable?']
      ],ids:[0,1,2,3,4,5,6,7,24,25]
    },
    {
      title:['2. What must survive?','2. Box die. What stay?'],
      body:[
        ['Mark records a riff. A week later you want all his takes in date order. Which part of that request should have to read ten gigabytes of audio?',
         'Mark play riff forty times. Grug want list by date. Must Grug listen to all forty again?'],
        ['On Linux, save each recording under a unique filename. Put the filename, musician and time in an SQLite table. Sort the rows, then open only the take Mark taps.',
         'Save sound in file. Write name, player and time in SQLite. Sort little rows. Open one big file.'],
        ['Give another machine the same two powers. It needs to fetch bytes by name and answer questions about rows. It can do both without mounting your disk.',
         'Second box need two tricks. Get big sound by name. Find little rows by question. No need share whole disk.'],
        ['<strong>R2</strong> holds named objects. <strong>D1</strong> runs SQL over rows. You could keep the object key in a D1 column. If the upload succeeds but the row insert fails, decide how you will find the orphan.',
         '<strong>R2</strong> keep sound by name. <strong>D1</strong> answer SQL questions. Write sound name in row. Sound saved but row failed? Grug need way find lonely sound.'],
        ['Suppose the song list is public and changes weekly. Keeping a nearby copy starts to make sense. <strong>KV</strong> caches values by key. The <strong>Cache API</strong> stores HTTP responses locally. Would you trust yesterday’s list of unpicked carrots?',
         'Public song list change once a week. Keep nearby copy. <strong>KV</strong> remember value by name. <strong>Cache API</strong> remember whole web reply here. Old song list fine. Old carrot count make extra carrot.']
      ],ids:[11,12,13,14,15,17,18]
    },
    {
      title:['3. How can Mei see you walk?','3. Mei see Grug walk'],
      body:[
        ['Move one square. How does Mei’s phone find out? It could keep asking “Did Jason move?” It would need to keep asking while you stand perfectly still.',
         'Grug move one tile. How Mei know? Phone ask “Grug move yet?” Ask again. Ask again. Grug asleep.'],
        ['On Linux, leave a connection open for each player. Call <code>epoll_wait()</code> to sleep until a socket has something to say. When a position arrives, send it to the other players who can see it.',
         'Keep socket for each player. epoll_wait() let Linux nap. Footstep wake it. Tell nearby friends.'],
        ['Now spread those connections across many machines. If your socket is in one process and Mei’s in another, an array of local sockets is suddenly half a room. Give the room a name and bring both ends together.',
         'Two boxes now. Grug socket on one. Mei socket on other. Each box think player alone. Send both to same named room.'],
        ['In Ancestral the <strong>Worker</strong> picks the room. In the family case its lookup reduces to this line.',
         'In Ancestral, <strong>Worker</strong> pick room. For family, line boil down to this.'],
        ['<pre>env.ANCESTRAL_PORCH\n  .getByName("family:v1")\n  .fetch(request)</pre>'],
        ['The result of <code>getByName</code> is a handle to one <strong>Durable Object</strong>. A <strong>WebSocket</strong> gives each phone a two-way connection to it. Knowing the room’s name still leaves you outside. The game checks membership and issues a short-lived ticket.',
         'getByName give handle to one <strong>Durable Object</strong>. <strong>WebSocket</strong> let each phone talk both ways. Room name easy to guess. Game check who you are and give short-lived ticket.'],
        ['<div data-cf-diagram></div>'],
        ['The motion channel checks the place, game day and access before forwarding a position. It can skip stale steps. Your phone smooths the movement between updates. Saving a family idea is a different operation that writes to persistent storage.',
         'Same place? Same game day? Allowed here? Send step. Miss one? Next step coming. Phone smooth out walk. Family idea different. Save that one to disk.'],
        ['If the socket drops, the game can fall back to ordinary requests. The motion relay uses <code>accept()</code>. Hibernating idle connections would require a different API and a way to rebuild the room’s in-memory state.',
         'Socket break? Phones ask again. Game use accept(). Want room sleep with sockets still open? Need hibernation API and way to put room back together.']
      ],ids:[21,22,23]
    },
    {
      title:['4. The recording outlives the request','4. Song long. Phone leave.'],
      body:[
        ['Mark uploads a take, then puts his phone in his pocket. The server needs a minute to transcribe it. What needs to happen before you can honestly say “received”?',
         'Mark send song. Put phone away. Notes take minute. When Grug allowed say “got it”?'],
        ['Save the audio. Write its ID to a spool directory. A daemon claims one file at a time, makes the score and records the result. You can acknowledge the upload as soon as both the audio and the job are safe.',
         'Save sound. Write job file in spool. Little daemon take file and make notes. Once sound and job both safe, tell Mark.'],
        ['What if the daemon finishes the score and dies before crossing the job off the list? Trying twice beats losing the song, provided both tries write the same score under the same ID.',
         'Daemon finish. Daemon die before checkmark. New daemon try again. Same song ID, same score. No twin score.'],
        ['<strong>Queues</strong> provides that persistent job list and delivery retries. <strong>R2 event notifications</strong> can put the job there when a file arrives. A <strong>Workflow</strong> earns its keep if the next step must wait three days for Mark to approve a correction.',
         '<strong>Queues</strong> keep job list and retry. <strong>R2 event notifications</strong> add job when sound arrive. Wait three days for Mark to fix one note? <strong>Workflows</strong> remember which step done.']
      ],ids:[28,29,30,31,32,33,34,35,36]
    },
    {
      title:['5. Who answers the door?','5. Who answer knock?'],
      body:[
        ['A friend wants a song from a machine in your house. First they need an address. Then a request has to get through the router. Then somebody has to check whether the friend can have the song.',
         'Friend want song on Grug computer. Where house? How get through door? Friend allowed song? Three questions already.'],
        ['You might publish a DNS record, put nginx on a public server and run <code>ssh -R</code> from home to forward a port back to your machine. Put a login check in front of that port.',
         'Publish address in DNS. Put nginx outside. Home machine call out with ssh -R so requests can follow line back in. Check friend at door.'],
        ['Could the same public network that answers the name also receive the request, check the visitor and forward it along a connection you opened from inside?',
         'What if people who answer “where?” can also take knock, check friend and send knock down open line?'],
        ['A <strong>proxied DNS record</strong> sends web traffic to Cloudflare. <strong>Access</strong> checks identity against a policy. <strong>Tunnel</strong> connects back through <code>cloudflared</code> running at home. Put the laptop to sleep and the song is still gone.',
         '<strong>Proxied DNS</strong> send knock to Cloudflare. <strong>Access</strong> check friend. <strong>Tunnel</strong> use line that cloudflared opened from home. Laptop nap? Song nap too.'],
        ['Want the laptop to stay off? Move the song and the code that checks permission. No amount of forwarding can make a sleeping machine answer.',
         'Want laptop off? Move song and permission check off laptop. Longer wire still end at sleeping box.']
      ],ids:[53,54,55,56,57,58,59,60,61,62,63,26,27,64]
    },
    {
      title:['6. Who should hear you?','6. Who hear Grug?'],
      body:[
        ['Four people are in the kitchen. You speak once. If your phone sends a separate copy to each listener, how many audio streams must it upload? Now add twelve guests.',
         'Four people in kitchen. Grug say “hi.” Phone upload three hi. Twelve more people walk in. Phone now upload fifteen hi.'],
        ['On Linux, put a media relay beside the game server. Send your audio once. The relay copies packets only to the listeners the game puts in earshot.',
         'Run relay on Linux. Phone send one hi. Relay copy hi to people close enough.'],
        ['Separate two decisions. The room knows who can hear you. A machine that handles audio efficiently can deliver those copies without understanding where the kitchen is.',
         'Room know who in kitchen. Other box good at copying sound. Why teach sound box floor plan?'],
        ['That second job is a <strong>Realtime SFU</strong>, a selective forwarding unit. For proximity chat in Ancestral, the room could authorize listeners and update subscriptions when a player walks outside. This is a design you could add to the game.',
         '<strong>Realtime SFU</strong> mean selective forwarding unit. Fancy name for “send hi to this list.” Could add voice chat to Ancestral. Player leave kitchen, room take player off list.']
      ],ids:[37,38,39,40,41,42,43,44,45,46,47,48,49,50]
    },
    {
      title:['7. Did the new code go live?','7. Which code answering?'],
      body:[
        ['You finish build B before build A. A was started first. If both jobs publish the instant they finish, which one ends up live?',
         'Old build A slow. New build B finish first. Both publish when done. Old build win. Grug unhappy.'],
        ['On Linux, write each build to its own directory. When you are ready, switch a single <code>current</code> symlink. Under a lock, check that the build still belongs to the intended commit before switching.',
         'Put A in one folder, B in other. One arrow called current. Take lock. Check which commit should win. Then move arrow.'],
        ['Saving an immutable build and directing traffic to it are different jobs. Once you separate them, you can test B, send it five percent of requests, then switch back without rebuilding A.',
         'Making folder and moving arrow are two jobs. Now test B first. Send five of every hundred knocks there on average. Bad? Move arrow back.'],
        ['The saved build is a <strong>Worker version</strong>. A <strong>deployment</strong> assigns traffic. The person or program promoting a version still has to guard against stale builds. A <strong>rollback</strong> changes the code serving requests. It leaves the database writes behind.',
         'Folder called <strong>Worker version</strong>. Arrow called <strong>deployment</strong>. Grug still check old build cannot sneak back. <strong>Rollback</strong> move arrow back. Database still remember what B did.'],
        ['Make a request that reports the running commit. Compare that answer with the intended build and the traffic split. A green build tells you only that the build finished successfully.',
         'Ask live app “what commit are you?” Check answer against plan. Green check by build only mean build worked.']
      ],ids:[65,66,67,68,69,70,71,72,73,74,75,76,77,78]
    },
    {
      title:['8. Can I run my old program?','8. Grug already have program'],
      body:[
        ['You have a perfectly good script that shells out to FFmpeg. Must you rewrite it to get it off your laptop?',
         'Grug have working FFmpeg script. Grug want shut laptop. Must Grug rewrite whole thing?'],
        ['On Linux your program starts a child process, passes it filenames and waits for an exit status. Loading the same JavaScript somewhere else was the easy part. Who supplies the process, executable and files?',
         'Linux start child, give child file names and wait for exit. New place can read JavaScript. Where child? Where FFmpeg? Where files?'],
        ['If you only need a parser, compile the parser into a library the host can call. If the script needs a whole Linux environment, package the binaries and dependencies with it. Save the finished audio outside that environment.',
         'Need one little parser? Bring parser as library. Need whole Linux kitchen? Pack pots, stove and cook. Put finished food somewhere safe.'],
        ['A <strong>Worker</strong> can call <strong>WebAssembly</strong>. Its virtual filesystem can provide per-request scratch space. For your existing native FFmpeg program, <strong>Containers</strong> can supply Linux. Local disk is temporary by default.',
         '<strong>Worker</strong> can call <strong>WebAssembly</strong> library. Worker tmp files last one request. <strong>Containers</strong> run Linux and real FFmpeg. Save result before temporary disk go away.']
      ],ids:[8,9,10,51,52]
    },
    {
      title:['9. Build only what you need','9. Grug remove parts'],
      body:[
        ['You want to put a family songbook online. It has twelve finished songs. No accounts. No uploads. What can you delete from the architecture?',
         'Twelve finished songs. Public songbook. Nobody log in. Nobody upload. Grug bring red pen.'],
        ['A directory of audio and one HTML page served by nginx would work. Give a host that directory and let it serve the files. On Cloudflare, Workers Static Assets can do the job.',
         'One folder. One HTML page. nginx works. Want somebody else serve folder? Workers Static Assets. Done.'],
        ['Now let Mark add a private take. That one change earns you permission checks, somewhere to write and a way to recover a failed upload. A live room still buys you nothing until two people have to agree on the same changing fact.',
         'Now Mark want upload secret take. Need check Mark. Need save file. Need survive bad upload. Still no need room keeper. Nobody fighting over last carrot.'],
        ['<strong>Try this brief on the next feature.</strong>','<strong>Grug ask builder this.</strong>'],
        ['<blockquote>Start with the simplest solution on one Linux machine. Show a concrete failure or operating burden that justifies each extra part. Give the smallest Cloudflare design that works with both laptops off. For each service, say which process, file or network call it replaces and what happens on a restart, a retry or two simultaneous writes. Leave out anything we cannot justify. Show how to verify the result.</blockquote>',
         '<blockquote>Make it work on one Linux box first. Show what breaks. Fix only that. Now make both laptops stay off. For each Cloudflare thing, name old program or file it replaces. Kill process. Try twice. Let two phones tap at once. Show what survives. Remove spare parts.</blockquote>']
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
      ["Every player need same tree. Tree busy.","Grug put tree.png in /var/www/game. nginx hand out tree.","Seoul wait for tree from Texas. Put copies near players and let path pick tree.","Workers Static Assets serve matching files straight from deployed folder. For secret tree, use run_worker_first and check who asking."],
      "Serve dist/ with Workers Static Assets. Run Worker first for /api/* and /private/* and test stranger get turned away.",
      "workers/static-assets/",
      "static site web page website HTML javascript CSS hosting httpd static files directory CDN sendfile root"
    ],
    [
      "Workers · fetch handler",
      "FastCGI with an event loop",
      ["Luna taps Save. The game has to check who she is and record her new score.","Have nginx pass POST /api/save to a FastCGI program. It checks the session, writes the score and replies with JSON.","The program needs the request and a way to answer. Let the host own the listening socket, TLS certificates and process startup.","Cloudflare calls your Worker’s fetch handler with a Request. Return a Response after the save succeeds or an error if it fails."],
      "Implement POST /api/save in a Worker fetch handler. Authenticate the player, validate the score, persist it and return an appropriate JSON response.",
      ["Luna get high score. Grug also claim high score.","nginx hand POST /api/save to FastCGI. Program check player, save score, send answer.","Why score program babysit port and certificate too? Let host do that and hand program question.","Workers call fetch handler with Request. Save first, send Response second."],
      "Build Worker for POST /api/save. Check player and score, try save, then tell phone in JSON if save worked.",
      "workers/runtime-apis/handlers/fetch/",
      "cgi backend server REST listen bind accept API Request Response HTTP POST webhook"
    ],
    [
      "Isolate · workerd",
      "One event loop in a shared runtime",
      ["You have hundreds of tiny JavaScript programs to run on one server. Each needs private memory.","Start each script in its own Linux process. The kernel keeps their memory separate.","A thousand engines allocate memory before the scripts do anything. Share the engine and give each script its own heap.","Cloudflare’s workerd runtime hosts V8 isolates with separate heaps. Requests can overlap or land in another isolate, so keep player sessions out of globals."],
      "Review Worker globals for cross-request data leaks. Keep only disposable caches there and move player sessions into shared storage.",
      ["Grug run many little scripts. Each want own pile of variables.","Grug start one Linux process per script. Kernel put wall between piles.","Thousand scripts bring thousand copies of engine. Grug want one engine, many little walls.","workerd run V8 isolates with separate heaps. Two requests can share one heap or get different ones, so never leave Luna’s login on table."],
      "Check Worker globals. Keep throwaway cache, move player logins to shared storage and test two players at once.",
      "workers/reference/how-workers-works/",
      "V8 runtime heap process globals memory JavaScript"
    ],
    [
      "Bindings · env",
      "Inheriting an open file descriptor",
      ["The photo uploader needs to save pictures in one album. Giving it the keys to every album would be risky.","Restrict a child process to the album directory with a filesystem sandbox. Pass it an open directory descriptor to use with openat.","A descriptor is useful only where the kernel recognizes it. Give each deployment a named handle to the right remote resource instead.","Cloudflare bindings put those handles on env. Your code can call env.MEDIA.put on its assigned R2 bucket without carrying an account API key."],
      "Bind the private R2 bucket as MEDIA and D1 as DB. Give staging separate resources and confirm it cannot write production data.",
      ["Photo app need one album. Grug rather keep rest of house.","Parent put child in sandbox with one album. Hand child directory handle. Child use openat to save photo.","Other machine stare at number 7. Give program a name the host can connect to the right album.","Cloudflare bindings give code handles on env. Call env.MEDIA.put and leave big account key at home."],
      "Bind R2 as MEDIA and D1 as DB. Give test cave its own pair and check test photo stay out of real album.",
      "workers/runtime-apis/bindings/",
      "FD passing SCM_RIGHTS credentials permissions API capability resource handle bucket environment"
    ],
    [
      "Custom Domain · Route · workers.dev",
      "nginx server_name and location",
      ["You want to try a new API, then put it on its own hostname or under /api/ on the site you already run.","Use nginx server_name for a whole host and location /api/ to forward just that part of an existing site.","One rule sends everything to your code. The other must leave the old site in charge of every unmatched path.","Cloudflare gives you a workers.dev address to try the code. A Custom Domain puts the Worker in charge of a hostname, while a Route matches a pattern in front of a proxied site."],
      "Use a Custom Domain for api.example.org and a Route for example.org/api/* on the existing proxied site. Test the original homepage and disable unused workers.dev access.",
      ["Grug try new API. Grug enjoy old homepage still working.","nginx server_name pick whole host. location /api/ pick one bit.","Send whole site to new program and goodbye homepage. Need rule for whole thing and rule for little bit.","Try Worker on workers.dev. Custom Domain give it whole hostname, Route give it matching paths on proxied site."],
      "Put Worker on api.example.org with Custom Domain. Use Route for example.org/api/* only, check homepage and close unused workers.dev entrance.",
      "workers/configuration/routing/",
      "DNS hostname reverse proxy path routing domain"
    ],
    [
      "Pages · Pages Functions",
      "Static webroot with optional request handlers",
      ["A band keeps its songbook in Git. Each push should publish the edits, and one form needs to collect song requests.","A Git hook builds the HTML and copies it into the nginx webroot. Forward /requests to a small program that stores submissions.","Every preview now needs its own matching files and form code. Let the same build publish both and use the path to choose the handler.","Cloudflare Pages builds sites from Git and can publish branch previews. Pages Functions let you run server code on selected paths using the Workers runtime."],
      "Check whether the songbook uses Pages or Workers. On Pages, keep Git previews working and add a Pages Function for /requests with separate preview storage.",
      ["Band push new songbook. One fan already ask for different song.","Git hook build HTML and copy to nginx. Little program at /requests take complaint.","Preview show new songs, old form still taking requests. Ship files and form together for every branch.","Pages build site from Git and make previews. Pages Functions run server code where form live."],
      "Check Pages or Workers first. On Pages add /requests Function and give preview its own place to save songs.",
      "pages/",
      "git preview branch deployment static website functions"
    ],
    [
      "Placement · Smart Placement",
      "Move the process closer to its database",
      ["A player in Seoul opens a profile. Loading it takes four database calls in Texas, each depending on the last.","Run the API near Seoul and time each SQL call. Then run the same program beside the database and measure again.","Four ocean crossings for four answers can cost more than one trip for the finished profile. Choose where to run the code by measuring the whole request.","Workers Placement lets you steer execution toward a backend. Smart Placement uses observed traffic to choose a location automatically when moving the work looks faster."],
      "Measure end-to-end profile latency with default placement and Smart Placement under similar traffic. Compare slow requests as well as the median.",
      ["Player in Seoul, profile in Texas. Ocean in way.","Grug time four SQL calls from Seoul, then run same API beside database.","Why swim ocean four times? Send question once, do four lookups in Texas, swim back with answer.","Workers Placement let Grug steer code near database. Smart Placement watch traffic and move work when trip look shorter."],
      "Time whole profile load with default and Smart Placement under same traffic. Check ordinary wait and worst waits.",
      "workers/configuration/placement/",
      "latency region backend database round trip"
    ],
    [
      "CPU time · wall time",
      "time(1) user + sys versus real",
      ["A song export takes six seconds. How much would a faster processor help?","Run time ./export-song and compare real with user plus sys. On a single thread, a big gap points to time spent waiting.","Waiting five seconds for an upload and spending five seconds encoding sound feel identical to the listener. They need different fixes and separate measurements.","Workers measure wall time for the whole job and CPU time for code execution. Network waits count toward only the first, so check your CPU budget before tuning the encoder."],
      "Measure Worker CPU time and wall time for the same export. Separate upload waits from encoding and check the applicable CPU limit.",
      ["Song take six seconds. Grug blame slow chip.","Run time ./export-song. Compare real with user plus sys for one thread.","Chip work one second, spend five staring at network. Faster chip still staring.","Workers wall time count whole wait. CPU time count chip work, with limit depending on plan and trigger."],
      "Measure both Worker clocks for one song. Find how much wait for upload, how much work on sound and how much CPU allowed.",
      "workers/platform/limits/",
      "duration performance profiling I/O wait timing limits"
    ],
    [
      "Node.js compatibility · virtual fs",
      "A partial libc and request-local tmpfs",
      ["An old JavaScript music library reads a template from disk and writes a temporary score before returning it.","On Linux, run node render.js with a read-only template and a fresh directory from mktemp -d for each job.","Two jobs using the same scratch filename could overwrite each other. Give each request a private workspace and share only the read-only inputs.","Node.js compatibility in Workers gives the fs module a virtual filesystem. Read bundled files from /bundle and use /tmp within one request, saving finished scores elsewhere."],
      "Check the library’s Node.js APIs and compatibility date. Read templates from /bundle, write scratch files to /tmp and persist the final score in R2.",
      ["Old music library insist on files. Grug just want song.","Run node render.js with read-only template. Give each job fresh folder with mktemp -d.","Two songs both named tmp.mid become exciting duet. Share template, keep scratch piles apart.","Workers Node.js compatibility give fs module virtual files. /bundle read only, /tmp gone after request, save good song elsewhere."],
      "Check Node APIs and compatibility date. Read /bundle, scribble in /tmp, keep finished score in R2.",
      "workers/runtime-apis/nodejs/fs/",
      "filesystem tmpfs temporary directory nodejs files scratch"
    ],
    [
      "WebAssembly · Wasm",
      "A portable compiled library",
      ["Tabulate already has a fast score parser written in Rust. You want to call it from JavaScript without maintaining a second parser.","Compile a shared library on Linux. A small wrapper passes it the score bytes and reads back the notes.","That library expects a particular processor and operating system. Compile the same logic to a portable instruction set and supply only the functions it needs.","Workers can load a precompiled WebAssembly module, also called Wasm, and call its exports. The parser still shares the Worker’s CPU and memory limits."],
      "Compile the Rust score parser to Wasm, import it in the Worker and benchmark a real score including the cost of copying bytes. Check results against the Linux parser.",
      ["Rust parser know music. Grug refuse teach second parser music.","Build Linux .so file. Wrapper hand it score bytes and take back notes.","Machine change, old binary sulk. Compile once for instructions both hosts understand and hand over only needed functions.","Workers load precompiled WebAssembly, or Wasm. Parser still eat from same CPU and memory bowl."],
      "Compile Rust parser to Wasm. Time real score including byte copies and check same notes come out as Linux.",
      "workers/runtime-apis/webassembly/",
      "C C++ Rust compile native library binary export"
    ],
    [
      "Cloudflare Containers",
      "An isolated Linux process tree and rootfs",
      ["You need to turn a WAV recording into a smaller file using the same ffmpeg build you tested on your laptop.","Install ffmpeg and its codecs on Linux, then run ffmpeg -i take.wav take.mp3.","A different build may lack your encoder. Package the executable and libraries together so each job starts with the same tools.","Cloudflare Containers lets you run your Linux image. Local disk is temporary by default, so copy the result to persistent storage before the instance stops."],
      "Package the tested ffmpeg build in a Cloudflare Container. Write the finished MP3 to R2, record its key in D1 and verify it after restarting the instance.",
      ["Grug send giant WAV. Friend still downloading yesterday.","On Linux run ffmpeg -i take.wav take.mp3 with right codecs.","Other machine bring ffmpeg and forget MP3 encoder. Pack program and friends together.","Cloudflare Containers run packed Linux image. Disk forget by default when instance stop, so put song somewhere that remember."],
      "Run tested ffmpeg in Cloudflare Container. Save MP3 to R2, keep key in D1 and check song survive restart.",
      "containers/",
      "native binary fork execve unshare cgroups process Docker shell Linux ffmpeg codec transcode image executable"
    ],
    [
      "D1",
      "SQLite behind an RPC interface",
      ["Which phones are still running an old version of Ancestral, and who owns them?","Open sqlite3 apps.db and join devices to users by user ID. Index the app and installed build so the query can skip unrelated records.","Each API machine with its own database file would see only part of the fleet. Give every handler access to one shared set of tables.","Cloudflare D1 provides a managed database with SQLite query semantics. A Worker runs SQL through a binding such as env.DB, leaving the database file with the service."],
      "Design D1 tables for users, devices and releases. Query outdated installs by numeric build and check the query plan before adding indexes.",
      ["One phone still run old Ancestral. Whose pocket?","Open sqlite3 apps.db and join devices to users. Index app and build to skip other phones.","Three API machines with three files give three answers. Grug want one set of tables all can ask.","D1 keep shared tables and speak SQLite. Worker ask through env.DB and leave file there."],
      "Build D1 tables for people, phones and releases. Find old installs by build number and check which indexes help.",
      "d1/",
      "database sql files persistent storage schema relational join query index tables SQLite relational"
    ],
    [
      "D1 read replication · Sessions",
      "Read replicas with a progress watermark",
      ["You change your profile name and open another screen. The old name pops right back.","On Linux, send writes to the main database and let nearby copies answer reads. A copy can be a few changes behind.","Have the save return a marker for the last change it saw. The next read should use a copy that has reached at least that point.","D1 read replication adds regional copies. The Sessions API keeps queries in order for a session, and a bookmark carries its progress into the next request."],
      "Enable D1 read replication and use the Sessions API. Return getBookmark() after a profile update and pass that value into withSession() on the next read.",
      ["Grug change name to Lord Grug. Next screen still say Grug.","Main database take writes. Nearby copies answer fast, sometimes with yesterday’s news.","Give save a receipt saying how far database got. Next copy must catch up to receipt before answering.","D1 read replication make nearby copies. Sessions keep reads moving forward and bookmark carry receipt to next request."],
      "Use D1 Sessions with read replication. Pass getBookmark() from save to next withSession() and check new name stay put.",
      "d1/best-practices/read-replication/",
      "read after write sequential consistency replica lag bookmark"
    ],
    [
      "R2 · bucket · object · key",
      "A file archive with GET and PUT",
      ["Update All needs to download a particular APK even after a newer build appears.","Keep each release at a distinct path under /srv/builds and let nginx serve the bytes. Record its path and checksum in the release table.","The build server can disappear, and a second server still needs the same files. Give the archive its own address and look up each upload by name.","R2 stores each file as an object inside a bucket. Its key is a unique name within that bucket, so android/258.apk is one key and the slash only looks like a directory."],
      "Store each signed APK under a unique R2 key and prevent overwrites. Keep the build, byte size, checksum and key in D1 and verify the download.",
      ["Phone ask for build 258. Build 259 arrive halfway through.","Grug keep one file per build under /srv/builds. nginx hand out exact one.","Build machine go home. Give files their own home both servers can reach by name.","R2 bucket hold objects. APK is object, android/258.apk is key, slash just part of name."],
      "Put each signed APK under fresh R2 key and guard against overwrite. Save build, size, checksum and key in D1 and check download.",
      "r2/buckets/",
      "files photos soundtrack audio music blob upload persistent storage S3 object store APK archive GET PUT version download"
    ],
    [
      "Presigned URL",
      "A temporary capability for one file operation",
      ["Mark wants to upload one guitar take from his phone. The other recordings must stay private.","Have the Linux API check his membership, accept the upload and copy it to private storage.","Every byte now travels through your API twice. Let the API authorize one destination and operation, then let storage check that permission itself until it expires.","An R2 presigned URL can allow PUT to one object key for a limited time. Anyone holding the link can reuse it until expiry, so keep its lifetime short."],
      "Verify album membership and issue a short-lived R2 presigned PUT for a new recording key. Keep the bucket private and avoid logging the URL.",
      ["Mark want add one solo. Mark need no keys to whole studio.","Linux app check Mark, take file, send file on to storage.","Grug server carry same heavy song in and out. Give Mark short permission slip and let storage read it.","R2 presigned URL allow PUT to one key until time up. Anyone with slip can use it again before then."],
      "Check Mark belong to album. Give short R2 presigned PUT for fresh key, keep bucket private and keep link out of logs.",
      "r2/api/s3/presigned-urls/",
      "signed URL bearer access expiration upload download"
    ],
    [
      "Workers KV · namespace",
      "A globally cached gdbm dictionary",
      ["Every Ancestral player needs the same set of menu labels. Those labels change once a month.","Store each language under a key in a gdbm file and keep a copy near each game server.","Pushing every edit to every machine immediately costs effort. Let each location fetch a value when asked and reuse it for a while.","Workers KV groups keys in a namespace and caches reads near users. Changes can take a minute or longer to appear elsewhere, which makes this a poor place to decide who redeemed an invite."],
      "Store translated menus in a KV namespace by language. Test a stale read after publishing an edit and keep invite redemption in transactional storage.",
      ["Million players ask what button say. Button change mind once a month.","Grug put one menu per language in gdbm. Give servers copies.","Why run around planet fixing one typo right now? Let each place ask when needed and keep answer awhile.","Workers KV group keys in namespace and cache answers nearby. Old typo can live a minute or longer, so keep one-use invites elsewhere."],
      "Put menus by language in KV namespace. Check old copy still works and use transaction for one-use invites.",
      "kv/concepts/how-kv-works/",
      "persistent storage database redis key value dictionary eventual consistency stale cache translation labels gdbm"
    ],
    [
      "Durable Object storage",
      "A private SQLite database per daemon",
      ["A winning goal should end the match and raise the score exactly once, even if the game restarts halfway through.","Have the match process write the goal ID and score to SQLite in one transaction. A unique goal ID catches a repeated message.","If the process restarts elsewhere, its old disk may be unreachable. Tie the records to the match’s identity so the next process can recover them.","SQLite-backed Durable Object storage gives each match its own private, strongly consistent database. Record the goal and score together before broadcasting the result."],
      "Use a transaction in the match Durable Object to reject repeated goal IDs and commit the score and final state together. Broadcast after commit and test a restart followed by a retry.",
      ["Last goal win match. Phone send last goal twice, very proud.","Linux game save goal ID and score in one SQLite transaction. Unique ID catch encore.","Game wake up on new machine. Old disk far away, so give match a notebook that follows its name.","Durable Object storage give each match private SQLite notebook. Commit goal and score together before yelling winner."],
      "Save unique goal ID, score and winner in one Durable Object transaction. Test restart and repeated goal, then check only one point added.",
      "durable-objects/api/sqlite-storage-api/",
      "persistent storage database concurrency mutex lock save game sqlite SQL transaction persistence private database deduplicate atomic"
    ],
    [
      "Cache API",
      "A local HTTP response cache",
      ["Hundreds of players refresh the same public leaderboard after a match. Sorting every score each time slows the game down.","Use nginx proxy_cache to keep the finished response for ten seconds. When it expires, run the query again.","Sometimes the program knows which replies are safe to share only after it builds them. Let it look up and save complete public responses itself.","The Workers Cache API exposes caches.default.match and put at the current data center. Another location may miss, so keep the source scores and regenerate the response when needed."],
      "Cache only the public leaderboard response for ten seconds using caches.default and Cache-Control. Test a miss, expiry and a signed-in request containing private details.",
      ["Hundred players ask who won. Grug sort same hundred scores hundred times.","nginx proxy_cache keep answer ten seconds. Then ask again.","Sometimes answer have private bits. Let code look before sharing answer with whole village.","Workers Cache API let caches.default match and put replies here. Next village may have none, so keep real scores."],
      "Keep public leaderboard ten seconds in caches.default. Test empty cache and expiry and make sure private bits stay out.",
      "workers/runtime-apis/cache/",
      "caches.default response HTTP local eviction expiry TTL"
    ],
    [
      "Hyperdrive",
      "PgBouncer with optional query caching",
      ["Your song library already lives in PostgreSQL. Opening a fresh connection for each search takes longer than the search.","Run PgBouncer beside the database and let requests borrow established connections for each transaction.","A busy app needs to reuse those connections across many short-lived callers. For repeated searches, it could also reuse the answer when a little delay in seeing edits is acceptable.","Hyperdrive pools connections to an existing PostgreSQL or MySQL database and can cache eligible reads. Use a cache-disabled configuration for reads that must reflect a recent write."],
      "Connect the Worker to existing PostgreSQL through Hyperdrive. Measure pooled search latency and use an uncached configuration for reads immediately after edits.",
      ["Grug want one song. Saying hello to database take longer than finding song.","Put PgBouncer beside Postgres. Borrow warm connection for transaction and give back.","Thousands of little callers need warm connections. If same search keep coming, maybe keep answer too.","Hyperdrive pool connections to Postgres or MySQL and can cache reads. Ask through uncached setup when new edit must show right away."],
      "Use Hyperdrive for old Postgres. Time searches and check fresh edit through setup with cache off.",
      "hyperdrive/",
      "Postgres PostgreSQL MySQL database connection pool query caching"
    ],
    [
      "Durable Objects · DO",
      "A named daemon with an epoll loop",
      ["Two players tap the last free foosball seat at the same instant. Both phones think they got it.","Run one Linux daemon per table and feed its event loop both requests. The first claim marks the seat taken before the second is checked.","Two machines can each start a referee for the same table. Route every claim for that table to one decision maker, while other tables keep playing independently.","A named Durable Object coordinates one table across requests. Other calls can slip in during an external network wait, so check and claim the seat in one storage transaction."],
      "Use one Durable Object per table. Atomically claim the last seat, retry safely and test two simultaneous players plus an instance restart.",
      ["Two players, one stool. Both sitting.","One Linux daemon per table read requests in order. Mark stool taken before checking next request.","Two servers hire two referees for same table. Give each table one name and send both players to same referee.","Durable Object play referee per name. Another request can sneak in during network wait, so check and claim stool in one transaction."],
      "Make one Durable Object per table. Race two players for last stool and test retry after restart.",
      "durable-objects/concepts/what-are-durable-objects/",
      "epoll epoll_wait multiplayer mutex lock daemon server socket chat rooms stateful race condition shared memory actor coordination concurrency atomic transactions game server"
    ],
    [
      "Namespace · getByName · stub",
      "A name service returning an RPC handle",
      ["Ancestral has a thousand matches. How does a move from one phone reach the same referee as a move from the other?","Give each Linux referee a Unix socket such as /run/matches/42.sock. Look up the socket from the verified match ID and send the move.","Socket paths work on one machine. Give the match a stable name and the caller a handle that can find it again even if it moves.","A Durable Object namespace groups objects of one class. Calling env.MATCHES.getByName(\"42\") returns a stub that forwards method calls to that named match."],
      "Check match membership on the server, derive the authorized match ID and call getByName on the MATCHES namespace. Test that both players reach the same object and outsiders are rejected.",
      ["Thousand games going. Grug throw ball, which referee get it?","Linux give match 42 socket /run/matches/42.sock. Check player belong, then send move there.","Other machine have no such socket. Keep match name steady and let handle find referee wherever referee went.","Durable Object namespace group referees of one kind. env.MATCHES.getByName(\"42\") give stub that carry calls to referee 42."],
      "Check player belong before using MATCHES.getByName. Prove two teammates get same referee and stranger get turned away.",
      "durable-objects/api/namespace/",
      "object ID RPC handle lookup routing match name"
    ],
    [
      "WebSockets · WebSocketPair",
      "A framed, full-duplex socketpair(2)",
      ["When Luna walks across town, Jason should see her move. Either phone might have the next update.","Keep a network connection open from each phone to a Linux daemon. Use epoll to notice incoming moves and forward them to the other players.","TCP hands you bytes. One read can contain half a move or three moves, so give each update a message boundary browsers understand.","A WebSocket carries messages both ways after an HTTP upgrade. In a Worker, WebSocketPair creates two ends so you can return one to the client and handle the other on the server."],
      "Authenticate the WebSocket upgrade, group players by town in a Durable Object and drop obsolete movement updates. Send a fresh snapshot after reconnect.",
      ["Luna walk past Jason. Jason still looking at empty road.","Linux daemon keep phones connected. epoll tell it who moved, then daemon tell friends.","TCP give pile of bytes. Is that half a step or three steps? Mark where each message ends so browser know.","WebSocket carry messages both ways after HTTP upgrade. Worker make WebSocketPair, hand one end to phone and keep other."],
      "Check player before WebSocket upgrade. Group town in Durable Object, skip old moves and send fresh map after reconnect.",
      "workers/runtime-apis/websockets/",
      "epoll epoll_wait multiplayer presence chat live real time realtime ws wss online push async broadcast upgrade bidirectional full duplex polling motion"
    ],
    [
      "WebSocket Hibernation API",
      "A supervisor holds idle connections",
      ["A family chat stays quiet overnight. You want the next message to arrive without keeping an entire room process awake for hours.","On Linux, let a supervisor keep the open connections and watch them with epoll. Start the room logic when a message arrives.","The new process has no memory of which connection belongs to which person. Keep a little identity data with each connection and save room history separately.","The WebSocket Hibernation API keeps connections open when an idle Durable Object leaves memory. On wake, read socket attachments and reload room history from storage."],
      "Use ctx.acceptWebSocket for the room and attach each verified member ID. On wake, restore the attachments, recheck membership and recover history from durable storage.",
      ["Family chat quiet all night. Why room still awake?","Linux supervisor hold connections and watch with epoll. Wake room when somebody finally type.","Room wake up, forget everybody. Tie name tag to each connection and keep history in notebook.","WebSocket Hibernation API let Durable Object sleep while Cloudflare hold lines. Read socket attachments and saved history when room wake."],
      "Use ctx.acceptWebSocket and attach verified member ID. After nap, read tags, check membership again and restore history.",
      "durable-objects/best-practices/websockets/",
      "sleep wake idle connection attachment hibernate chat"
    ],
    [
      "Streams · server-sent events (SSE)",
      "pipe(2) or tail -f over HTTP",
      ["Tabulate is transcribing a long recording. Mark wants to see which minute it has reached while the job is still running.","Have the job append progress lines to a log and watch them with tail -f. A web handler can forward each line as it arrives.","A browser needs to know where one update ends and the next begins. Send each event with a delimiter and let the browser reconnect if the connection drops.","A Worker can send chunks through a ReadableStream. Server-sent events add a text/event-stream format for one-way updates to EventSource, while commands like Cancel use another request."],
      "Stream transcription progress over SSE with event IDs. On reconnect return current status, and send cancellation through a separate authenticated POST.",
      ["Mark want see how far song got. Spinner already went around world.","Job write progress to log. Grug run tail -f and see lines arrive.","Browser get bytes in funny lumps. Put gap between updates and let browser come back if line break.","Worker ReadableStream send pieces now. Server-sent events use text/event-stream so EventSource hear one update at a time, and Mark send Stop separately."],
      "Send progress with SSE and event IDs. Give latest status on reconnect and check user before separate Stop request.",
      "workers/runtime-apis/streams/",
      "push live stream output streaming response EventSource text/event-stream one way notifications progress updates"
    ],
    [
      "Service bindings · RPC",
      "Private Unix domain socket plus RPC",
      ["Two download apps need the same release checks. Nobody outside those apps needs to call the checker.","Put the checks in one Linux process and listen on a Unix socket. File permissions limit which clients can reach it.","The callers now run on different machines. Give only approved programs a way to reach the checker, plus a way to call a method without writing a new HTTP endpoint.","A service binding privately connects one Worker to another. Use it to forward a request or call an exposed method directly through RPC."],
      "Give each authorized download Worker a service binding to a private release validator. Call validateRelease by RPC and confirm the validator has no public route or workers.dev endpoint.",
      ["Two apps need same release check. Grug avoid fixing same bug twice.","One Linux checker listen on Unix socket. Permissions choose who can knock.","Apps move to different machines. Give each approved app private way to reach checker and ask by method name.","Service binding join two Workers without public address. Forward request or use RPC to call method directly."],
      "Give download Workers private service binding. Call validateRelease with RPC and check no public route or workers.dev door left open.",
      "workers/runtime-apis/bindings/service-bindings/",
      "ipc AF_UNIX socket unix socket remote procedure call private service internal method"
    ],
    [
      "Outbound fetch · subrequest",
      "libcurl",
      ["Ancestral needs the forecast for Seoul. The weather provider’s key belongs on the server.","Have the Linux API use libcurl to request the forecast with a timeout. Parse the answer and send the phone only the weather fields it needs.","The phone’s request may arrive instantly while the provider stalls. Treat the call you make as a separate request with its own deadline and error handling.","A Worker’s fetch handler receives the incoming request. Calling fetch(url) inside it makes an outbound HTTP subrequest that counts toward the Worker’s limits."],
      "Fetch Seoul weather from a fixed upstream URL in the Worker. Keep the key in a secret, set a timeout, check response.ok and handle a provider outage.",
      ["Phone ask about Seoul rain. Phone need no weather company key.","Linux server use libcurl with timeout. Send phone weather, keep key.","Phone ask fast, weather company answer next winter. Give second question its own clock and plan for silence.","Worker fetch handler hear phone. Calling fetch(url) ask weather company and use one outbound subrequest from budget."],
      "Keep weather key in Worker secret. Call fixed forecast URL with timeout and check both bad reply and no reply.",
      "workers/runtime-apis/fetch/",
      "HTTP client outgoing request upstream libcurl timeout"
    ],
    [
      "TCP sockets · connect()",
      "connect(2) on a stream socket",
      ["A studio meter publishes a retained MQTT reading. Subscribe to its topic to get the latest value.","On Linux, an MQTT library opens a TCP connection to the broker, negotiates TLS and exchanges protocol packets.","An HTTP client expects a status line and headers. The broker speaks a different protocol, so you need a way to send and receive bytes directly.","Workers TCP sockets provide outbound connect() with readable and writable streams. You still need protocol code, and some addresses and ports are blocked."],
      "Verify that Workers TCP sockets allow the broker and port. Use TLS, a compatible MQTT client and a timeout, then close the socket after the reading.",
      ["Studio meter speak MQTT. Grug want see how loud guitar got.","Linux MQTT library open TCP line, set up TLS and trade packets with broker.","HTTP client want HTTP headers. Broker speak MQTT. Give library raw bytes.","Workers TCP sockets give outbound connect() and streams to read and write. Some addresses and ports off limits, and Grug still need MQTT library."],
      "Check Workers TCP sockets allow broker and port. Use TLS and MQTT client, set timeout and close line after reading.",
      "workers/runtime-apis/tcp-sockets/",
      "outbound network TCP protocol binary stream MQTT TLS port"
    ],
    [
      "Inbound TCP and UDP · Spectrum",
      "inetd, accept() and recvfrom()",
      ["An old arcade cabinet sends scores over a TCP connection and player positions in UDP packets. Neither looks like a web request.","Bind a port for each protocol. Use accept() to get a stream of bytes from each TCP client and recvfrom() to read individual UDP packets.","If the game code runs only when called, who keeps those ports open between turns? Leave a listener running and hand each new conversation to the game.","Spectrum can pass inbound TCP connections and UDP flows to a Worker’s connect() handler in public beta. A service binding can also deliver TCP internally."],
      "Check Spectrum eligibility for both protocols. Test the Worker’s connect() handler with one split TCP score and two separate UDP position packets.",
      ["Old arcade box send score in TCP, feet in UDP. Box never heard of web.","Grug bind two ports. Read long string of bytes after accept(), little packets with recvfrom().","Grug go home after round. Who sit by ports all night and wake Grug when box talks?","Spectrum keep watch and hand TCP or UDP to Worker connect() in public beta. Inside app, service binding can hand over TCP too."],
      "Check plan first. Send one score in two TCP pieces and two UDP packets through Spectrum to connect() and check both results.",
      "workers/reference/protocols/",
      "socket listen stream datagram binary protocol"
    ],
    [
      "ctx.waitUntil()",
      "Finish an HTTP reply before filling the cache",
      ["The phone has its map tile ready. Why wait for the server to save another copy?","A Linux web server can finish the response, then write the tile into its disk cache before handling the next job.","A host that stops your code when the reply goes out may cut that write short. You need a way to say which unfinished work deserves a little extra time.","Pass the cache write to ctx.waitUntil(). After the HTTP response or disconnect, all such tasks share up to 30 seconds and get no automatic retry."],
      "Use ctx.waitUntil() for a cache write with a cloned map response. Check that a failed write still leaves the player with a usable map.",
      ["Map ready. Phone wait while server make spare map for next guy.","Grug send map first, then save spare on disk. Server still sitting there.","New host see reply and send Grug home mid-scribble. Grug need little overtime slip.","Give spare copy job to ctx.waitUntil(). All slips share up to 30 seconds after reply or hangup, no second shift if job fail."],
      "Send map now. Give ctx.waitUntil() a copy to cache and test with broken cache.",
      "workers/runtime-apis/context/",
      "background response promise fire and forget HTTP cache"
    ],
    [
      "Cron Triggers · scheduled()",
      "crontab and crond",
      ["Check the download page every hour, even if nobody opens the app.","Add 0 * * * * /opt/bin/check-release to the server’s crontab. The clock daemon starts the script at the top of every hour.","The check takes seconds, yet something must stay awake to watch the clock. Put the timetable with the host and have it call your code when due.","A Cron Trigger holds the UTC timetable and calls the Worker’s scheduled() handler. Convert local rules such as bedtime using the family’s time zone."],
      "Run the release check with an hourly UTC Cron Trigger. Deduplicate alerts by release ID so an unchanged broken link produces one alert.",
      ["Nobody touch phone all night. Grug still want hourly check on download.","Grug put 0 * * * * /opt/bin/check-release in crontab. Little clock man start script each hour.","Script work two seconds. Why rent whole cave so clock man can sit for other 3,598?","Cron Trigger keep timetable in UTC and call scheduled() when due. For bedtime, translate to clock where kid lives."],
      "Set hourly Cron Trigger. Have scheduled() check release and ring once per broken release ID.",
      "workers/configuration/cron-triggers/",
      "cron job crond scheduler recurring timer periodic hourly UTC"
    ],
    [
      "Durable Object alarms",
      "A saved deadline and timerfd",
      ["A room has three guest passes, each expiring at a different minute. The last player just left.","Store the expiry times in SQLite, arm timerfd for the earliest one and wait in epoll. On wake, remove every expired pass and set the next timer.","The deadlines survive a process exit, but the open timer disappears. Store the next wake-up alongside the room so the host can restart it on time.","Each Durable Object can set one alarm at a time with setAlarm(). The host invokes alarm() at least once and retries failures, so removing an already expired pass must be harmless."],
      "Store pass deadlines in the room’s Durable Object. Rearm for the earliest deadline on changes and test duplicate alarm() calls with three staggered expiries.",
      ["Three guest passes die at three times. Last guest leave, clock still matter.","Grug save list in SQLite and use timerfd to wake at first deadline. Cross off all due, set clock again.","Process die, list live, clock dead. House need clock outside sleeping room.","Durable Object get one alarm, so setAlarm() for first pass. Host can try alarm() again, so crossing off same pass twice must do nothing."],
      "Save three pass times. Set one Durable Object alarm for first, rearm after changes and ring twice in test.",
      "durable-objects/api/alarms/",
      "cron sleep wakeup timer schedule timeout timerfd epoll deadline expiry"
    ],
    [
      "Queues · producer · consumer",
      "A job spool and a pool of background processes",
      ["Mark wants to record the next take while Tabulate is still working out the notes in this one.","Save the audio, then drop a file containing its ID in /var/spool/tabulate. A background process claims that file, writes the score and removes the job.","What if it writes the score and dies before removing the job? Keep each job until someone confirms success, and use its ID to recognize a second attempt.","In Cloudflare Queues, the producer sends a message and the consumer handles it later. Delivery is at least once by default, so save one result per recording ID."],
      "Queue recording IDs after saving the audio. Test a consumer crash just after the score is saved and verify a retry reuses that result.",
      ["Mark ready for take two. Computer still counting notes in take one.","Grug save song and put number in /var/spool/tabulate. Helper grab number, write score, toss slip.","Helper finish score then fall over holding slip. Next helper need check number before writing whole song again.","With Queues, producer put slip in and consumer do job later. Slip come at least once by default, so one song number get one score."],
      "Queue saved take by ID. Stop consumer just after score saved and check retry find same score.",
      "queues/reference/delivery-guarantees/",
      "background jobs task queue retry mq_send worker pool acknowledgement idempotency spool"
    ],
    [
      "Dead letter queue · DLQ",
      "A directory for jobs that exhausted their retries",
      ["One damaged recording fails every time Tabulate tries to read it. How can Mark find it after the other takes finish?","Count attempts in the spool. After the last failure, move the job file into failed/ and alert whoever can inspect the recording.","Retry forever and you waste a slot on the same bad file. Delete it and you lose the trail, so keep a separate place to inspect and rerun it.","Configure a dead letter queue (DLQ) on the Cloudflare Queues consumer to catch messages that reach the retry limit. Without one, those messages are discarded."],
      "Set a retry limit for transcription jobs and attach a DLQ. Alert on new failures and provide a replay command that checks the recording ID first.",
      ["Take seven sound like half a file. Helper try again, still half a file.","Grug count tries and move tired job to failed/ when tries run out. Ring little bell.","Try forever, waste helper. Throw away slip, Mark never find take seven.","Give Queues consumer a dead letter queue, or DLQ, for slips out of tries. Without one, last failed slip go poof."],
      "Give consumer retry limit and DLQ. Ring bell on arrival and check song ID before replay.",
      "queues/configuration/dead-letter-queues/",
      "failed jobs quarantine replay poison message"
    ],
    [
      "R2 event notifications",
      "inotifywait feeding a job spool",
      ["When someone uploads a family photo, the album needs a thumbnail.","Run inotifywait -m -e close_write originals/ and hand each finished file to a thumbnail script.","Uploads now land in remote storage with no local directory to watch. Let storage announce each new original and keep a record until the script picks it up.","R2 event notifications send matching changes to a Queue. Filter object creation to originals/ and write results under thumbs/ so each thumbnail ends the job."],
      "Connect R2 object-create notifications for originals/ to a Queue. Write thumbnails under thumbs/ and test that one upload cannot start a resize loop.",
      ["New photo of cat arrive. Album want tiny cat.","Grug run inotifywait -m -e close_write originals/ and give finished photo to shrinking script.","Cat now land on somebody else’s disk. Ask owner of disk to put slip in box whenever new original arrive.","R2 event notifications put slip in Queue for originals/. Save tiny cat in thumbs/ or Grug spend evening making smaller cats."],
      "Watch originals/ with R2 event notifications. Have Queue consumer write thumbs/ and check tiny cat make no more jobs.",
      "r2/buckets/event-notifications/",
      "inotify object create bucket watcher file uploads"
    ],
    [
      "Workflows",
      "A shell script with checkpoints and a pause for approval",
      ["The book proof takes an hour to render. Its author might take three days to approve it.","Have a shell script validate the source, render a PDF, record the file path in SQLite and stop. An approval command reads that path and publishes the proof.","Now every interruption needs its own restart logic. Save each finished step’s result and let a later event resume the script exactly where it stopped.","Cloudflare Workflows saves completed steps and retries failures. Start a separate rendering job, then use step.waitForEvent() with a week’s timeout for approval."],
      "Run rendering separately. Wait up to seven days for approval of this proof ID in a Workflow, then publish once using that ID as an idempotency key. Test retries and timeouts.",
      ["Computer make book in hour. Author stare at one comma for three days.","Grug script check book, make PDF, save path in SQLite and quit. Approval command find PDF and send to printer.","Power go out between any two chores. Grug want list that remembers where to start again, even after comma debate.","Workflows remember steps and retry broken ones. Send big render job out. Give step.waitForEvent() whole week for comma decision."],
      "Send render job out. Workflow wait seven days for yes on exact proof ID. Use ID to prevent second print. Test timeout and retry.",
      "workflows/",
      "checkpoint step retry resume orchestration durable execution approval"
    ],
    [
      "K2 · event streams",
      "An append-only log with a bookmark per reader",
      ["The dashboard needs each release immediately. An audit script catches up once a day and sometimes has to start over.","Append one JSON line per release to a log. Give each reader its own saved byte offset so one can be behind the other.","A reader that deletes a finished item starves the other one. Keep a shared history for a set time, with a separate place marker for each reader.","K2 keeps records in an event stream with independent subscriptions. The public beta on Workers Paid lets a new subscription replay from the oldest retained record."],
      "Write each release to K2 once. Give the dashboard and auditor separate subscriptions and verify a fresh auditor can rebuild from retained records.",
      ["Dashboard hungry now. Auditor show up tomorrow and want yesterday’s news.","Grug append one line per release to file. Each reader save own byte number.","If first reader eat page, second reader eat nothing. Keep book a while and give each reader own bookmark.","K2 stream keep book and each subscription keep place. In public beta on Workers Paid, new reader can start at oldest page still there."],
      "Write release once to K2. Give dashboard and auditor own subscriptions and test replay before old pages expire.",
      "k2/",
      "streaming kafka retention subscription offset replay"
    ],
    [
      "Basin · Pipelines, Catalog and SQL",
      "Log collection, Parquet files and SQL",
      ["Which Android build had the highest failure rate over the past year?","Have the updater append one JSON line per attempt. Convert each day’s file to Parquet with DuckDB and group the rows by build to count failures and attempts.","A year of files spreads across machines, and each report has to rediscover the files and columns. Give intake, table tracking and queries separate jobs.","Basin Pipelines cleans incoming events and writes them to R2. Basin Catalog tracks Iceberg tables and Basin SQL queries them across files."],
      "Send anonymized update outcomes through Basin Pipelines into an Iceberg table in Basin Catalog. Use Basin SQL to show attempts and failure rate by build.",
      ["Which build break most often? Grug suspect last one because still angry.","Grug save one line per try, use DuckDB to pack each day into Parquet and divide failures by tries for each build.","Year later Grug got 365 files and three spellings of version. Clean rows on way in and have one keeper remember which files make table.","Basin Pipelines clean rows and write to R2. Basin Catalog track Iceberg tables and Basin SQL do counting across files."],
      "Feed anonymous update results to Basin Pipelines. Register Iceberg table in Basin Catalog and ask Basin SQL for tries and failure rate per build.",
      "basin/",
      "Pipelines R2 Data Catalog R2 SQL analytics data lake Iceberg DuckDB"
    ],
    [
      "Cloudflare Images",
      "ImageMagick behind nginx",
      ["Faces shows one portrait in a small grid and the same portrait much larger on a profile. Sending the full photo for every tiny face wastes data.","Run magick face.jpg -thumbnail 64x64 small.jpg, repeat at 256 pixels and serve both files with nginx.","Add a third size and every old photo needs another pass. Store one original and give each reusable resize rule a name the phone can request.","Cloudflare Images calls a named rule a variant. For a hosted photo, the delivery URL selects which size and fit to serve."],
      "Keep the original portrait in Cloudflare Images and define 64 and 256 pixel variants. Check the smaller one in the grid and the larger one on the profile.",
      ["Tiny face in list. Why phone download enough face for billboard?","Grug run magick face.jpg -thumbnail 64x64 small.jpg, do again for 256 and let nginx serve both.","Designer want third size. Grug want give size a name once and let phone ask for it on any face.","Cloudflare Images call named recipe a variant. Ask for face by ID and variant in URL, get face that fits."],
      "Keep original in Cloudflare Images. Make 64 and 256 pixel variants and check list and profile use right face.",
      "images/optimization/hosted-images/create-variants/",
      "image resize photo avatar optimization thumbnail"
    ],
    [
      "Cloudflare Stream",
      "ffmpeg and an adaptive video server",
      ["A guitar lesson plays beautifully on Wi-Fi and freezes halfway through the solo on the train.","Use ffmpeg to encode the same lesson at several bitrates. Cut matching segments, list them in an HLS playlist and serve them with nginx.","The player can now pick a smaller next segment when the signal drops. Someone still has to make, align and deliver those versions for every lesson, including live ones.","Cloudflare Stream takes an upload or a live feed and encodes and delivers multiple bitrates. An adaptive player chooses a version as the connection changes."],
      "Put one Tabulate tutorial on Cloudflare Stream. Throttle the phone connection during the solo and verify playback adapts without restarting.",
      ["Mark hit big solo. Train lose signal and Mark hold same note for mile.","Grug use ffmpeg to make fat and thin copies, cut at same beats and list pieces for player in HLS playlist.","Player can grab thin piece when signal weak. Who going to cut every lesson this way while Mark playing live?","Cloudflare Stream make and serve matching versions from recording or live feed. Player pick size as signal change."],
      "Put one lesson on Stream. Make connection slow in middle and check song keep going.",
      "stream/",
      "HLS DASH encoding adaptive bitrate livestream video"
    ],
    [
      "Realtime SFU",
      "A WebRTC relay that selects tracks for each listener",
      ["In Ancestral you can hear the band inside the garage. Outside, you should hear only the people on the street.","Connect the phones directly with WebRTC. Every singer sends a separate copy of their microphone audio to each nearby listener.","With nine listeners each singer uploads nine copies. Send one track to a server and have it forward copies to a list that changes when people move.","Realtime SFU is a selective forwarding unit for WebRTC audio, video and data channels. Your backend authorizes publishers and chooses which tracks each listener subscribes to."],
      "Use Realtime SFU for room voice chat. Publish each microphone once and test that walking outside drops the garage tracks and adds the street tracks.",
      ["Grug hear drummer in garage. Grug walk three blocks, still hear drummer.","Grug wire phones together with WebRTC. Each singer send one copy to each ear in room.","Nine friends mean phone sing nine times. Send once to helper with list of who still inside.","Realtime SFU forward chosen sound, video and data tracks. Game decide who may send and whose ears still in garage."],
      "Use Realtime SFU for room chat. Publish mic once and check drummer go quiet when Grug leave garage.",
      "realtime/sfu/",
      "VoIP voice calling WebRTC proximity chat selective forwarding unit tracks subscriber"
    ],
    [
      "Realtime TURN",
      "coturn as a fallback relay",
      ["A call rings and both people answer, but it goes silent whenever one phone is on hotel Wi-Fi.","Let WebRTC try a direct connection. Run coturn on a reachable Linux host and give both clients temporary credentials for that relay.","A firewall or router may block the direct path even though both phones can reach the relay. Keeping a public relay available near distant callers is another server job.","Realtime TURN provides the relay when WebRTC needs a detour. Your app still introduces the callers and decides who may join."],
      "Configure short-lived Realtime TURN credentials for an authorized call. Force relay-only mode in a test and verify audio passes in both directions.",
      ["Hotel phone ring fine. Grug answer and get high quality silence.","Grug run coturn on public Linux box and give phones short passes. Phones try direct route first.","Hotel wall let both phones call box, block phones calling each other. Now Grug need handy box wherever family travel.","Realtime TURN lend relay for detour. Grug app still introduce two callers and decide who get in."],
      "Give callers short Realtime TURN passes. Force relay in test and listen both ways.",
      "realtime/turn/",
      "VoIP WebRTC NAT firewall ICE call audio"
    ],
    [
      "RealtimeKit",
      "A meeting server plus web and mobile libraries",
      ["The family wants one button to join a video call, a list of people in the room and a mute button that stays accurate.","Run a WebRTC media server on Linux. Keep a participant list in a separate service and send join, leave and mute updates to each client over a WebSocket.","After one phone reconnects, three screens disagree about who is muted. Give the call one shared meeting state and let all the clients subscribe to it.","RealtimeKit manages meetings and media with web and mobile SDKs and optional controls. Your backend checks membership, adds the participant and returns their join token."],
      "Use RealtimeKit for a family meeting and issue participant tokens only after checking membership. Test mute state and the roster after a reconnect.",
      ["Family want join button, list of faces and big button for silencing blender.","Grug run WebRTC server on Linux with guest list. Send join and mute news over WebSocket.","Uncle reconnect and now three screens disagree about blender. Need one meeting book that all screens read.","RealtimeKit manage call and guest list, give phone and web code with ready buttons. Grug server check guest, add guest and hand back token."],
      "Use RealtimeKit for family call. Check family before giving token and test guest list and mute after reconnect.",
      "realtime/realtimekit/",
      "meeting conference participant video chat SDK UI Kit"
    ],
    [
      "Email Routing and Email Workers",
      "Postfix aliases and procmail",
      ["Wobot sends crash reports to one address. How do you find every report for a particular build without opening each message?","Point a Postfix alias at a local mailbox. Use procmail to pass reports to a script that saves attachments and indexes build numbers in SQLite.","Forwarding gets a human a copy, while indexing needs the original message as input. Let the rule for each address choose a destination or call a program.","Email Routing can forward incoming mail to a verified address or invoke an Email Worker’s email() handler. To search the reports later, have that code save and index them."],
      "Route Wobot crash mail to an Email Worker. Keep attachments private in R2 and index message IDs and build numbers in D1 for repeatable imports.",
      ["Wobot send 40 letters about falling over. Grug want only ones from Tuesday build.","Grug give Postfix one address and let procmail feed script that save files and write build numbers in SQLite.","Sometimes Grug want letter delivered, sometimes Grug want machine to open it. Let address pick who get envelope.","Email Routing forward to verified address or call Email Worker via email(). Grug still need save and index letters to find Tuesday ones."],
      "Feed Wobot reports to Email Worker. Save files privately in R2 and index build and message ID in D1 once per letter.",
      "email-service/api/route-emails/email-handler/",
      "incoming inbound email-service SMTP mail filter aliases"
    ],
    [
      "Email Service · Email Sending",
      "A transactional SMTP relay",
      ["An invited player needs a sign-in link in their email. The app must be able to start a new message.","Have the app hand mail to Postfix on localhost. Postfix can queue it and use an authenticated SMTP relay for delivery.","Receiving forwarded mail gives you no way to initiate that invitation. The app needs an outbound sender with permission to reach the intended recipients.","Email Sending is the outbound part of Cloudflare Email Service, in beta via Worker binding, REST or SMTP. Workers Free limits recipients to verified destination addresses in your account."],
      "Check the plan and sender domain before using Email Sending for invitations. Test with a verified destination and show a clear error if a recipient is ineligible.",
      ["Friend need invitation. Checking inbox harder does not send one.","Grug give letter to local Postfix. Postfix line up letters and hand them to SMTP relay with login.","Mail slot good for getting letters. Need somebody who can carry new one out to friend’s address.","Email Sending in Cloudflare Email Service beta take mail by Worker binding, REST or SMTP. Workers Free only reach verified destinations on Grug account."],
      "Check plan and sending domain for Email Sending. Try verified address and show reason if next friend cannot get mail.",
      "email-service/",
      "outbound invitation transactional email sendmail"
    ],
    [
      "Browser Run",
      "Headless Chrome and Playwright",
      ["The download page returns HTTP 200. On a narrow phone the Install button is underneath the footer.","Run npx playwright test on Linux with a 360-pixel viewport. Have Chrome load the page, try the button and take a screenshot.","curl can tell you the HTML arrived, yet only a browser lays out the finished page. To check after every release, keep a browser ready for the test script.","Browser Run, formerly Browser Rendering, runs headless Chrome remotely. Use a quick action for a screenshot or a browser session for a sequence of Playwright interactions."],
      "After deployment use Browser Run at 360 pixels wide. Verify the Install button is visible and clickable, check its target and save a screenshot.",
      ["Server say 200. Grug see Install button hiding under footer.","Grug run npx playwright test with skinny Chrome window, try button and take picture.","curl can read word Install through wall. Finger cannot, so Grug need real browser after every push.","Browser Run, once called Browser Rendering, lend remote Chrome. Quick action take picture, Playwright session can try button too."],
      "Use Browser Run after push. At 360 pixels try Install button, check where it goes and save picture.",
      "browser-run/",
      "browser rendering screenshot PDF Puppeteer CDP testing"
    ],
    [
      "Workers AI",
      "A GPU model server called over RPC",
      ["How can the book app turn each paragraph into a list of numbers representing its meaning?","Run an embedding model in a Python service on a Linux GPU machine. Send the paragraph to the service and save the returned vector with its paragraph ID.","Most days the GPU sits idle, then a new edition needs thousands of calls. Rent the calculation per request and leave the model loaded elsewhere.","Workers AI runs supported models on Cloudflare GPUs. Your Worker or other client selects an embedding model, sends text and stores the returned vectors."],
      "Use one Workers AI embedding model for both passages and queries. Record the model name and vector length with each batch so incompatible vectors never mix.",
      ["Grug want turn paragraph into little row of numbers that remember what paragraph about.","Grug run Python model on Linux GPU box. Send words over, save numbers beside paragraph ID.","Expensive box sleep six months then eat whole book on Tuesday. Grug rather pay for Tuesday.","Workers AI run supported model on Cloudflare GPU. Grug choose model, send words and keep numbers."],
      "Use same Workers AI model for book and question. Save model name and number of columns per batch.",
      "workers-ai/",
      "inference embeddings text model machine learning GPU"
    ],
    [
      "AI Gateway",
      "A reverse proxy for model APIs",
      ["A slow model makes three apps retry at once. Which app ran up the bill, and how many times did it ask?","Put an nginx reverse proxy in front of the model APIs. Count requests by app, record response times and limit how often each app can call.","If both the proxy and each app retry, a single question multiplies into many paid calls. Pick one place to count attempts, stop retries and choose a fallback.","AI Gateway can meter usage, rate-limit calls, retry, cache or switch models. Disable request and response body logging for private prompts while retaining usage metadata."],
      "Route model calls through AI Gateway with one bounded retry policy. Disable payload logging and confirm the logs contain usage counts without prompt or response text.",
      ["Model take nap. Three apps keep asking if awake and bill get very awake.","Grug put nginx in middle to count calls by app, time each answer and slow down loud app.","If app retry three times and middle man retry too, Grug buy same question many times. Give one fellow retry budget.","AI Gateway count usage, slow calls, retry, cache or pick backup model. Turn off body logs so Grug count questions without keeping diary."],
      "Give AI Gateway one retry budget. Switch off payload logs and check counts stay while question and answer disappear.",
      "ai-gateway/",
      "proxy model providers token cost inference fallback rate limits"
    ],
    [
      "Vectorize",
      "A FAISS nearest-neighbor index",
      ["Someone searches the book for “getting steeper”. The paragraph they want says “increasing slope”.","On Linux, turn each paragraph and question into vectors using one model. Load the paragraphs into FAISS and ask for the five closest matches to each question.","Scanning every paragraph per query gets slow, and maintaining an index on every server means updating each copy. Share one index that returns IDs for the closest matches.","Vectorize stores and searches vectors you supply. Your code embeds the question, then uses the returned IDs to fetch the actual paragraphs from a store such as D1."],
      "Index paragraph vectors by stable ID in Vectorize. Embed “getting steeper” with the same model and fetch the top five passages from D1 to check relevance.",
      ["Grug type “getting steeper”. Book say “increasing slope” and grep shrug.","Grug turn paragraphs and question into numbers with same model. Ask FAISS on Linux which five rows sit closest.","Whole book scan take long time. Keeping fresh copy on every box take longer, so share one lookup table and get page numbers back.","Vectorize keep vectors and find neighbors. Grug still make question vector and use matching IDs to get real words from D1."],
      "Put passage vectors in Vectorize. Use same model for question and read five nearest hits from D1.",
      "vectorize/",
      "vector search embedding similarity semantic search KNN ANN"
    ],
    [
      "AI Search",
      "A document crawler, indexer and search service",
      ["A player asks “How do I get back home?” The instructions live somewhere in a growing set of game manuals.","On Linux, extract the text, split it by heading and build a search index with links back to each page. Run a script after every edit to refresh it.","One renamed page can leave stale passages in the results. Make one service responsible for following the collection, updating its index and returning relevant sections.","AI Search indexes uploaded documents, a website or a connected R2 bucket and accepts natural-language questions. For external sources, allow time for changes to sync."],
      "Connect the published R2 manuals to AI Search. Link each hit to its source and verify an edited travel instruction replaces the old one after sync.",
      ["Grug lost in game. Manual on how to get home also lost.","Grug split Linux text files by heading, index each piece and keep link home to page. Run again after edits.","Somebody move page and old directions still send Grug into sea. Need one librarian who revisits shelf and fixes index.","AI Search read uploaded files, website or R2 bucket and find passages from plain question. Changed outside pages need time to sync."],
      "Give AI Search published R2 manuals. Link hits to pages and check new directions after sync.",
      "ai-search/",
      "RAG retrieval AutoRAG semantic documents knowledge base crawler"
    ],
    [
      "Web Search API",
      "curl and diff for watching public pages",
      ["Did the vendor change its release instructions this morning? Yesterday’s copy of the manual cannot tell you.","Keep a list of vendor pages, download them with curl and use diff to spot changes.","The new announcement may live at a URL you have never seen. Ask a public search index for candidate pages, then read the original before drawing a conclusion.","Web Search API goes through AI Gateway and returns titles, links and descriptions. Fetch the vendor’s page separately for the full instructions."],
      "Use Web Search API to locate the latest vendor release notes. Open the original, verify its date and link the exact section that changed.",
      ["Did vendor move button this morning? Yesterday’s manual very sure it did not.","Grug keep list of pages, get each with curl and use diff to spot edits.","Brand new page missing from list because brand new. Ask big index for likely links, then go read page.","Web Search API go through AI Gateway and give title, URL and little description. Grug open original because little description might drop word “never”."],
      "Find latest notes with Web Search API. Open vendor page, check date and link changed part.",
      "web-search/",
      "internet search engine web results curl jq live information"
    ],
    [
      "Agents SDK",
      "A daemon with SQLite, timers and live clients",
      ["Two people follow the same Ancestral release. After a phone reconnects, both should see which checks passed and when to try the next one.","Run a small Linux daemon per project. Store checks in SQLite, set a timer for the next poll and send changes over WebSockets.","Now a process restart loses the timer and every client needs to find the correct project again. Give each project a stable address with saved state and scheduled work.","The Agents SDK runs each agent on a Durable Object and provides state, scheduling, tools and live connections. Add a model if the agent needs to choose its next action."],
      "Create one Agents SDK instance per project. Persist release checks and the next check time, then verify two reconnecting clients see the same history.",
      ["Jason see check pass. Ramya reopen phone and see check still thinking.","Grug run little program per project with SQLite notebook, timer and WebSocket to each phone.","Program restart, timer gone, phones asking which program is theirs. Give each project permanent address with notebook and clock.","Agents SDK give each agent a Durable Object with memory, jobs, tools and live lines. Add model if Grug want helper to decide what next."],
      "Give each project own Agents SDK instance. Save checks and next time, then reconnect both phones and compare.",
      "agents/",
      "agent memory durable state scheduling tool calling WebSockets"
    ],
    [
      "Sandboxes · Linux containers",
      "A disposable Linux container with exec()",
      ["A generated music project comes with a Makefile and a native program that turns notes into a PDF. You want just the score back.","Build a Linux image with the compiler and music tools. Run each build in a fresh container with networking off and copy out the requested file.","A fresh directory alone still exposes the build machine’s environment. Give each job its own short-lived Linux environment, limit what it can reach and inspect what comes out.","Cloudflare Sandboxes can start a Linux container from your image and run commands through exec(). Keep credentials outside, limit network access and validate the exported file."],
      "Give each score build a fresh Linux sandbox with tools preinstalled and Internet disabled. Enforce a timeout, validate the PDF and export only that file.",
      ["Strange Makefile promise sheet music. Grug want PDF and would like rest of computer back.","Grug pack Linux image with music tools, start fresh container with network off, run make and take out score.","New folder still share machine and secrets. Give job own little machine for one song and check what it hands back.","Cloudflare Sandboxes start Linux container from Grug image and run commands with exec(). Keep keys outside, Internet off and check PDF before keeping."],
      "Give build fresh Linux sandbox with tools inside, no Internet and short clock. Check PDF and keep only PDF.",
      "sandbox/",
      "Sandbox SDK native binaries shell container image isolated environment Docker"
    ],
    [
      "Dynamic Workers",
      "A separate script interpreter per job",
      ["A player wants a custom scoring rule for a round of foosball. The rule needs the goals and the clock, with no access to the rest of the save.","Start a separate JavaScript interpreter for the rule. Pipe in a copy of the match data and read back a number.","A new process can still inherit files, credentials and network access. Load the rule in an isolated runtime and explicitly give it only the inputs and operations it needs.","Dynamic Workers load JavaScript, Python or WebAssembly at runtime in a separate Worker. Set globalOutbound to null to block direct network calls, and use a Linux container for native binaries."],
      "Run each scoring rule in a Dynamic Worker with globalOutbound set to null. Pass only a match snapshot, bound CPU use and reject scores outside the allowed range.",
      ["Player bring own foosball rule. Rule need goals and clock, no reason to meet family address book.","Grug start separate interpreter, feed copy of match and ask for one number back.","New process might still have keys and phone line. Give rule empty room, score slip and pencil.","Dynamic Workers load JavaScript, Python or Wasm in separate Worker. Set globalOutbound to null to cut direct calls, use Linux container for native tools."],
      "Run rule in Dynamic Worker with globalOutbound set to null. Give only match copy, limit CPU and check number before keeping.",
      "dynamic-workers/",
      "untrusted scripts isolates runtime loader Python Wasm JavaScript egress"
    ],
    [
      "DNS · Zone",
      "BIND named and its zone file",
      ["Give every phone one address for app downloads even when you move the files to a new machine.","Put the server’s IP and downloads.ld0.org in /etc/hosts on a Linux machine. Try getent hosts downloads.ld0.org.","That fixes one machine. Give the whole internet one place to ask who controls this name and what its address is.","DNS is the lookup system and a zone is the part of the naming tree you manage together. Change one A record in Cloudflare DNS and other machines pick up the new address as cached answers expire."],
      "Add a downloads hostname in the ld0.org zone. Preserve all existing mail records.",
      ["Grug move download box. Every phone still knock on old box.","Grug write new number beside downloads.ld0.org in /etc/hosts. Linux box happy.","Other phone never read Grug’s file. Make one answer phones can ask for.","DNS do asking, zone hold names Grug control. Change A record in Cloudflare DNS once and wait for old answers to expire."],
      "Add downloads hostname in ld0.org zone. Leave mail records alone.",
      "dns/zone-setups/",
      "dig getent /etc/hosts A AAAA CNAME MX TTL nameserver hostname"
    ],
    [
      "Proxy status · Origin",
      "nginx proxy_pass to an upstream",
      ["You want people to download music through a front server while mail still goes straight to the mail machine.","Point the music hostname at nginx and use proxy_pass to fetch tracks from a private file server. Give the mail hostname its own address.","You now maintain a public web server just to forward requests. Could the service that answers address lookups choose which hosts get a middleman?","Cloudflare’s Proxy status does that per record. Orange sends supported web traffic through Cloudflare to the origin, the server with the files, while gray gives clients a direct DNS answer."],
      "Proxy the website through Cloudflare, keep the mail host DNS only and check both with dig.",
      ["Grug want music served at front desk. Mailman should go straight to mail room.","Grug point music name at nginx. proxy_pass fetch song from box in back.","Now Grug babysit front desk too. What if address book send music callers to somebody else’s desk?","Cloudflare Proxy status pick route. Orange send web request through Cloudflare to origin box when song needed, gray give direct address for mail."],
      "Proxy website. Keep mail host DNS only. Check both with dig.",
      "dns/proxy-status/",
      "orange cloud gray grey DNS only proxied reverse proxy dig mail"
    ],
    [
      "Full (strict) TLS",
      "nginx proxy_ssl_verify on",
      ["The browser shows a padlock when downloading a build. How do you know the front server got the file from the right machine?","Use HTTPS for the upstream in nginx. Set proxy_ssl_verify on, configure a trusted CA bundle and match the certificate to the upstream hostname.","Encrypting the browser connection covers only the first hop. The middleman must check who answers on the second one too.","Cloudflare Full (strict) TLS checks the origin certificate’s name, dates and issuer on the second HTTPS connection. An expired certificate can stop downloads."],
      "Verify the origin certificate before enabling Full (strict), then test the HTTPS path and redirect HTTP.",
      ["Padlock on phone. Who check box behind first box?","Grug tell nginx use HTTPS upstream and turn proxy_ssl_verify on. Give it trusted issuers and expected name.","First padlock guard first trip. Second trip need own check or wrong box can send song.","Full (strict) TLS make Cloudflare check name, dates and issuer at origin. Expired paper, no song."],
      "Verify origin certificate. Enable Full (strict). Test HTTPS and redirect HTTP.",
      "ssl/origin-configuration/ssl-modes/full-strict/",
      "ssl certificate HTTPS CA origin nginx proxy_ssl_verify"
    ],
    [
      "CDN · Cache Rules",
      "Varnish or nginx proxy_cache",
      ["Everyone in Seoul downloads the same large game build from Texas. Only the tiny file naming today’s build changes every day.","Use nginx proxy_cache near the players. Reuse each versioned file and fetch the current release list fresh.","A copy in one city helps one city. You need many nearby copies and a rule about which answers may get old.","Cloudflare’s CDN stores copies near users. Cache Rules decide which responses qualify and how long they stay fresh, so keep changing manifests and private data out of the shared cache."],
      "Cache versioned APKs aggressively. Bypass caching for the current update manifest and private responses.",
      ["Seoul ask Texas for same giant game a thousand times. Little list of latest builds change tomorrow.","Grug put nginx proxy_cache in Seoul. Keep numbered game, fetch little list fresh.","Now London ask Texas too. Grug need many cupboards and one rule for what goes in.","Cloudflare CDN supply nearby cupboards. Cache Rules keep numbered game long time and skip private stuff and changing list."],
      "Cache versioned APKs long time. Bypass cache for current update manifest and private responses.",
      "cache/how-to/cache-rules/",
      "TTL stale Varnish cache-control bypass APK purge"
    ],
    [
      "Single Redirects",
      "nginx return 301",
      ["An old bookmark points to /get. You want the browser to show /downloads instead and keep the chosen language.","Put return 301 /downloads$is_args$args inside nginx’s exact /get location. Check the Location header with curl -I.","Keeping an old server around just to say where the new page lives is expensive. Answer before the request travels there.","Single Redirects sends a redirect at Cloudflare’s edge for a matching proxied URL. Enable query preservation and the browser follows the new address with its language setting."],
      "Redirect /get to /downloads with Single Redirects. Preserve the query string and check the Location header for a language parameter.",
      ["Grug send /get link to family. Grug move page to /downloads five minutes later.","nginx answer old path with return 301 /downloads$is_args$args. Browser follow, language choice come too.","Grug keep whole old box alive to say “go over there.” Let first stop say it.","Cloudflare Single Redirects give browser new address at edge. Turn on Preserve query string so Grandma still read in Chinese."],
      "Send /get to /downloads. Keep query string and check language choice survive.",
      "rules/url-forwarding/single-redirects/",
      "301 302 Location URL forwarding nginx rewrite query string"
    ],
    [
      "Web Application Firewall (WAF)",
      "ModSecurity in front of nginx",
      ["A public download URL needs only GET and HEAD. Other request methods still reach the app.","Have nginx check the path and method before forwarding. For this path, return 405 for any method outside that pair.","Repeat this on six servers and the seventh can miss the rule. Put a shared request inspection step in front of them.","The Cloudflare Web Application Firewall (WAF) can block a request by path and method with a custom rule. Managed rules cover common threats, while your app still checks permissions."],
      "Block unexpected methods on the download endpoint while keeping HEAD and GET working.",
      ["Download door supposed to hand out files. Somebody keep asking door to do other jobs.","Grug tell nginx check path and method. GET and HEAD go through, rest get 405.","Grug set rule on six boxes. Of course box seven just arrived.","Cloudflare WAF check requests before boxes. Custom rule block wrong methods here, managed rules catch common trouble, app still check who allowed."],
      "Allow GET and HEAD on download endpoint. Block other methods there.",
      "waf/",
      "HTTP method HEAD GET security filtering ModSecurity custom managed"
    ],
    [
      "Rate limiting rules",
      "nginx limit_req and limit_req_zone",
      ["A broken phone retries sign-in hundreds of times a minute. Each try can send another text.","Use nginx limit_req_zone with a client IP as the key and limit_req on the sign-in path. Allow a small burst for ordinary retries.","The retry storm still consumes your bandwidth. Move the counter closer to the caller and decide how to treat several people behind one router.","Cloudflare rate limiting rules count matching requests over a time window and can block excess attempts. Keep exact billing limits in the app because distributed counts can lag."],
      "Rate-limit bursts of login attempts by IP. Allow for legitimate users behind a shared NAT.",
      ["One phone forget when to stop asking for code. Text bill remember.","Grug put nginx limit_req on login. Count by IP, allow little burst.","Flood still reach Grug’s wire. Count earlier, and remember whole family share one IP.","Cloudflare rate limiting rules count matching tries per time window and block extras. Count can lag, so Grug keep exact coin count in app."],
      "Limit login bursts by IP. Remember whole family can share one public IP.",
      "waf/rate-limiting-rules/",
      "limit_req_zone throttle burst NAT abuse 429 quota"
    ],
    [
      "Turnstile",
      "CAPTCHA plus a server-side verification call",
      ["You open sign-up to the public and wake up to a thousand fake accounts.","Show a challenge in the form. Have the Linux backend check the answer against a one-use value stored in the session before creating an account.","Now you maintain a puzzle that strangers practice solving. Let a specialist issue a short-lived receipt your backend can check independently.","Turnstile’s widget issues a single-use token valid for five minutes. Verify it with Siteverify on the server and check hostname and action before proceeding with the usual identity checks."],
      "Validate each Turnstile token once with Siteverify on the backend. Require success, expected hostname and action before processing sign-up.",
      ["Grug open sign-up before sleep. Wake with thousand new friends named 74728.","Grug ask puzzle and keep answer in server session. Check once before making account.","Now Grug work full time inventing puzzles. Let puzzle expert hand out tickets server can check.","Turnstile ticket good once for five minutes. Server ask Siteverify, check hostname and action, then still find out which friend this is."],
      "Add Turnstile to public signup. Verify success, hostname and expected action on server.",
      "turnstile/get-started/server-side-validation/",
      "CAPTCHA bot form signup token Siteverify challenge"
    ],
    [
      "Cloudflare Access",
      "nginx auth_request plus an identity provider",
      ["Only three family members should reach the release dashboard. The build viewer and the log viewer are separate apps.","Put nginx in front of both. Have auth_request ask one sign-in service whether this person may enter.","Every new tool needs the same guard, and a direct link to a backend can skip it. Make each app require proof the shared guard admitted this request.","Cloudflare Access checks identity against policy and issues an application token. Validate it at the origin and keep decisions like who can publish inside the app."],
      "Restrict the release dashboard to approved accounts with Cloudflare Access. Verify the application token at the origin and confirm direct requests without it fail.",
      ["Three people may see release tools. Grug have two tools and somehow four login screens.","Grug put nginx in front. auth_request ask same guard who may come in.","Someone know side door to box. Make box demand signed pass even at side door.","Cloudflare Access check identity and rules, then issue pass. Origin verify pass, app decide who may push big red button."],
      "Require Access for approved dashboard accounts. Check pass at origin and test door with no pass.",
      "cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/",
      "login auth proxy private password sign-in SSO identity provider Zero Trust JWT"
    ],
    [
      "Cloudflare Tunnel · cloudflared",
      "ssh -R managed by systemd",
      ["You want to check a dashboard running on a home machine from the airport. Your router won’t accept new inbound connections.","From home, run ssh -N -R 9000:localhost:8080 relay. The relay can now reach your dashboard on its own loopback port 9000.","The home machine can call out, so keep that direction. Delegate the public relay and have a local daemon reconnect when the link drops.","Cloudflare Tunnel provides the route and cloudflared maintains outbound connections from your machine. Add Access for a private dashboard and keep the host awake."],
      "Expose localhost port 8080 through Tunnel and require Access before anyone can reach the admin panel.",
      ["Grug at airport, dashboard at home. Router say no visitors.","Home box run ssh -N -R 9000:localhost:8080 relay. Relay ask own port 9000 and reach home port 8080.","Home can call out fine. Let little daemon keep calling out and somebody else run relay.","Cloudflare Tunnel give route, cloudflared keep outbound connections. Put Access on dashboard and tell home box no naps."],
      "Tunnel localhost port 8080. Require Access for admin panel.",
      "tunnel/",
      "ssh -R reverse tunnel NAT localhost port forwarding systemd outbound"
    ],
    [
      "Load Balancing",
      "HAProxy with health checks",
      ["The main download server has stopped answering. A second machine already has the same signed builds.","Configure HAProxy to probe /health on both machines and mark the second one as a backup. Forward new requests there if the first fails.","Now the one machine running HAProxy can take down both downloads. Move the checks and choice of destination out to several locations.","Cloudflare Load Balancing monitors endpoints and steers requests between pools according to health and policy. You still have to keep both sets of files in sync."],
      "Probe /health on both origins and fail over if the primary goes down.",
      ["Main download box dead. Spare box full of perfectly good copies, doing nothing.","Grug tell HAProxy check /health and use spare if main box sick.","HAProxy box also mortal. Ask several places to check and send visitors to good box.","Cloudflare Load Balancing watch groups of boxes and pick healthy destination. Grug still put same files on both."],
      "Probe /health on both origins. Fail over when primary down.",
      "load-balancing/",
      "failover health checks HAProxy backup pool redundancy"
    ],
    [
      "Spectrum",
      "nginx stream for UDP or HAProxy in TCP mode",
      ["Your multiplayer server receives player movement as UDP packets. A regular website proxy expects HTTP requests.","Configure nginx stream with listen 9000 udp and forward packets to the game daemon. The client can keep speaking the same protocol.","The relay now absorbs every burst of game traffic on one network link. Move that relay onto a larger network that understands packets without needing URLs.","Cloudflare Spectrum proxies supported TCP connections or UDP flows to a listener. Check the plan and port first, especially for a custom game protocol."],
      "Check the Spectrum plan, protocol and port before proxying the existing UDP game server. Verify gameplay through the proxy.",
      ["Player send little UDP packet saying “moved left.” Web proxy ask where URL went.","Grug use nginx stream with listen 9000 udp. Forward packets to game box.","Big crowd still fill one wire to relay. Need big network to pass packets without asking for web page.","Cloudflare Spectrum forward TCP or UDP to listening box. Check plan covers game port before promising everyone can play."],
      "Check plan before putting UDP game server behind Spectrum.",
      "spectrum/",
      "TCP UDP network L4 HAProxy stream port game DDoS"
    ],
    [
      "Cloudflare CLI · cf",
      "A command-line client for the control plane",
      ["Before changing ld0.org, list the records that already point at the download service.","A shell script can call the provider’s API with curl and filter each JSON page with jq.","Every new resource needs another endpoint, another set of arguments and another script. Give those operations consistent command names and help text.","The Cloudflare CLI, cf, covers account resources and app development. Try cf dns records list --zone ld0.org and check for additional pages."],
      "Identify the project’s configured CLI and account, then list DNS records for ld0.org across all pages. Report proposed changes without applying them.",
      ["Grug want know where download names point before touching anything.","Grug use curl to ask API, jq to sift answers. Repeat for next page.","One script per kind of thing. Grug now need script to find script.","Cloudflare CLI called cf give commands for many things. Try cf dns records list --zone ld0.org and remember answers can have more pages."],
      "Check CLI and account. List all pages of DNS records for ld0.org and show plan before changing anything.",
      "cf/get-started/resources/",
      "curl jq shell terminal zones cf dns records list command line API"
    ],
    [
      "Wrangler",
      "make, a dev server and deployment scripts",
      ["You changed the update endpoint. You want to try it locally and then publish the same code to a test address.","Give a Makefile three targets. Run a local HTTP server with make dev, publish with make deploy and watch logs with make tail.","An ordinary server can behave differently from the hosted runtime. Have one tool read the project configuration and reproduce the target APIs locally.","Wrangler is a CLI for Workers projects. Use npx wrangler dev to test locally, wrangler deploy to publish and wrangler tail to inspect live requests."],
      "Run npx wrangler dev for local testing, then deploy with Wrangler to staging and verify the response.",
      ["Grug fix update button. Grug prefer first test subject be Grug.","Grug make three Makefile targets. dev run server, deploy send code, tail watch trouble.","Local server lack some tricks real server do. Need tool that read same settings and speak same APIs.","Wrangler read project config for Workers. Run npx wrangler dev to try, wrangler deploy to ship and wrangler tail to watch."],
      "Run npx wrangler dev. Test locally. Deploy to staging with Wrangler and verify response.",
      "workers/wrangler/",
      "make command line CLI wrangler.toml wrangler.jsonc server localhost dev deploy tail"
    ],
    [
      "Workers Builds",
      "Git post-receive hook plus make",
      ["You pushed a fix to master from a phone. The site still runs yesterday’s code because the build laptop is closed.","On a Git server, let a post-receive hook check out the pushed commit and run make test && make deploy for master.","That works as long as someone maintains the build machine. Have a hosted runner listen for a push, check out the exact commit and record the result.","Workers Builds connects a Git repository to a Worker. Choose the production branch, project directory and commands, then verify the live commit after the build."],
      "Configure Workers Builds for the master branch and the app’s root directory. Include the Git SHA in the version endpoint and verify it after deployment.",
      ["Grug push fix from phone. Laptop asleep, old bug wide awake.","Git server hook see master change. Check out commit and run make test && make deploy.","Grug now own build machine and its many opinions. Want somebody else run commands on each push and keep result.","Workers Builds watch Git branch and run build and deploy commands in chosen folder. Grug still check live commit."],
      "Build from GitHub master. Show Git SHA at version endpoint. Check after deploy.",
      "workers/ci-cd/builds/",
      "GitHub GitLab CI CD continuous integration git push deployment hook master"
    ],
    [
      "Wrangler environments",
      "Separate systemd units and config files",
      ["You need to test saving a fake family profile without putting it into the live game.","Run two systemd units from the same binary. Give each its own EnvironmentFile, database and service account.","Changing only the hostname can leave both processes writing to the same database. Make one explicit choice select the whole set of resources.","Wrangler environments define named deployment targets in one config. Use --env staging and give that target separate database and bucket bindings plus its own secrets."],
      "Give staging a separate database, bucket and credentials. Check the target before deploying with --env staging.",
      ["Grug make test family named Potato. Grug prefer Potato stay out of real family.","Same program, two systemd units. Each get own settings, database and keys.","Different front door can still lead to same kitchen. Pick all test resources together.","Wrangler environments let Grug pick --env staging. Give staging own database, bucket and secrets or Potato move in."],
      "Give staging own database, bucket and credentials. Check target before deploy with --env staging.",
      "workers/wrangler/environments/",
      "staging production dev testing config env EnvironmentFile bindings"
    ],
    [
      "Workers Secrets",
      "systemd LoadCredential or protected environment variables",
      ["The music service needs an API key. Anyone with a copy of the phone app can inspect the files you ship.","Keep the key on the Linux server with systemd LoadCredential. Have the backend read it from its credentials directory and make the API call.","Your hosted code has no machine where you can install that file. Supply the value separately from the source whenever the service runs.","Workers Secrets stores encrypted values and exposes them to server code as bindings. Set one with npx wrangler secret put MUSIC_KEY and read env.MUSIC_KEY in the Worker."],
      "Configure the upstream API key with npx wrangler secret put MUSIC_KEY for the intended environment. Keep the value out of Git, phone bundles and logs.",
      ["Music service want key. Grug almost mail key to every phone on Earth.","Grug keep key on server with systemd LoadCredential. Server read key and make call.","Rented code have no box where Grug put file. Need private delivery straight to running code.","Workers Secrets store encrypted key. Use npx wrangler secret put MUSIC_KEY, then server read env.MUSIC_KEY and keep mouth shut."],
      "Use npx wrangler secret put MUSIC_KEY for right environment. No key in Git, phone or logs.",
      "workers/configuration/secrets/",
      "secret put API key credentials environment variable sensitive token systemd"
    ],
    [
      "Compatibility date and flags",
      "Feature-test macros like _POSIX_C_SOURCE",
      ["A platform fixes URL parsing. Your old download links accidentally depend on the previous behavior.","On Linux, cc -D_POSIX_C_SOURCE=200809L links.c selects which interfaces the headers expose. Rerun the link tests when changing that choice.","A hosted runtime updates underneath you. Ask for the behavior your tests cover and a way to try one change at a time.","A Worker’s compatibility_date selects the default API behaviors for that date. Compatibility flags override individual changes while Cloudflare keeps updating the runtime."],
      "Pin compatibility_date in source control and run regression tests before advancing it.",
      ["Yesterday funny URL work. Today somebody fix bug Grug secretly depended on.","Grug choose Linux interfaces when compiling with _POSIX_C_SOURCE=200809L. Test again when choice change.","Hosted engine change while Grug sleep. Need way to keep old behavior and try one fix at a time.","Worker compatibility date pick default behavior. Flags flip individual changes while Cloudflare keep engine updated."],
      "Pin date in repo. Run regression tests before moving date forward.",
      "workers/configuration/compatibility-dates/",
      "compatibility_date compatibility_flags API behavior pin upgrade POSIX regression"
    ],
    [
      "Worker versions and deployments",
      "Release directories and a current symlink",
      ["Two people publish the same evening. Both see a successful upload, yet phones show different release numbers.","Store each build in a directory named after its Git commit. Check readlink current to see which directory actually serves requests.","An upload creates a candidate. To explain what people receive, record separately which candidates get traffic and in what proportions.","A Worker version captures code and configuration. A deployment assigns traffic to one or two versions, so compare that assignment with what /version returns."],
      "Report the Git SHA, uploaded version ID, active deployment and version returned by the public endpoint.",
      ["Two people upload builds. Both green ticks, phones disagree.","Grug put builds in folders named after Git commits. Run readlink current to see which one serving.","Folder existing tell Grug very little. Need separate record of who getting which build.","Worker version hold code and settings. Deployment send traffic to one or two versions, so Grug check that and /version."],
      "Report Git SHA, uploaded version ID, active deployment and version public URL return.",
      "workers/versions-and-deployments/",
      "rollback release conflict git race condition version ID SHA symlink current traffic"
    ],
    [
      "Gradual deployments",
      "Weighted nginx upstreams",
      ["A new music player works on your phone. You want to catch failures before everyone gets the new backend.","Run both releases behind nginx. Give the old upstream weight 95 and the new one weight 5, then compare their error rates.","One good request proves little. Shift a small share of real requests first and make sure both releases can read the same saved playlists.","Gradual deployments split traffic between two Worker versions. Raise the new version’s share as results come in, or send traffic back if failures climb."],
      "Send 5% of traffic to the new version, compare error rates and increase the share if healthy.",
      ["New player work on Grug phone. Grug count sample size on one thumb.","Grug put both builds behind nginx. Give old weight 95 and new weight 5.","Watch errors on small share before sending more. Both builds must understand same saved songs.","Gradual deployments split requests between two Worker versions. Raise share for music, lower for screaming."],
      "Start at 5% new. Compare error rates. Raise share if healthy.",
      "workers/versions-and-deployments/gradual-deployments/",
      "canary weighted nginx upstream rollout traffic percentage split"
    ],
    [
      "Rollbacks",
      "Repoint the current release symlink",
      ["The new login service crashes every time someone opens Ancestral. Yesterday’s release worked.","Keep the previous release directory, point the current symlink back to it and reload the service.","Yesterday’s executable may expect a column you removed this morning. Check the old code against today’s data and dependencies before sending it requests.","A Workers rollback routes traffic to an eligible earlier version. Data writes and schema changes remain, and a deleted resource can prevent the rollback."],
      "Check schema compatibility, roll back to the last known good version and verify the live endpoint.",
      ["New login crash. Yesterday Grug could actually play.","Grug point current symlink back to old folder and reload service.","Old code ask for column Grug deleted at breakfast. Check today’s database and dependencies first.","Workers Rollbacks send traffic back to eligible old code. Deleted resources can block trip, and database still remember breakfast."],
      "Check schema and required resources. Roll back to last good version. Test live URL.",
      "workers/versions-and-deployments/rollbacks/",
      "revert undo deployment previous version symlink database migration schema"
    ],
    [
      "Workers Logs",
      "journald and journalctl",
      ["Someone reports a failed update at 2 a.m. You were asleep and need to see what happened.","Write a request ID, release and error code to the system journal. Later run journalctl -u updates --since today.","A request can run on any machine, and you cannot predict which journal to open. Send the records to one searchable place with a retention policy.","Workers Logs collects invocation details, application messages and exceptions when enabled. Sampling can omit requests, and retention limits how far back you can search."],
      "Capture failed updates in Workers Logs with a request ID, release SHA and error code. Exclude tokens and personal data and check retention.",
      ["Update fail at two in morning. Grug busy being unconscious.","Service write request ID, build and error to journal. Grug run journalctl -u updates --since today after coffee.","Which box saw request? Put journals together before evidence go away.","Workers Logs collect calls, messages and crashes when enabled. Sampling skip some, old records expire, Grug drink coffee faster."],
      "Log request ID, release SHA and error code on failed updates. Leave out tokens and personal data.",
      "workers/observability/logs/workers-logs/",
      "syslog logs errors debug grep journald journalctl history retention sampling"
    ],
    [
      "Real-time logs · wrangler tail",
      "tail -f or journalctl -f",
      ["You can make a song download fail by tapping Replay twice. You want to watch the next attempt as it happens.","Run journalctl -fu music on the server. Tap Replay and match the new error to the request ID.","Your next tap may land on a different machine. Subscribe to live events for the service across its machines.","Real-time logs stream live Worker events with npx wrangler tail even when stored logs are off. Busy services may sample the stream."],
      "Run npx wrangler tail while reproducing the failed download and identify the error for that request ID.",
      ["Tap Replay twice, music stop. Grug want hear server side of story.","Grug run journalctl -fu music and tap twice. Match fresh complaint to request ID.","Next tap land on different box. Need listen to service wherever it run.","Real-time logs via npx wrangler tail let Grug listen live with stored logs off. Busy service may skip some messages."],
      "Run npx wrangler tail. Reproduce failed download. Match error to request ID.",
      "workers/observability/logs/real-time-logs/",
      "live stream tail -f journalctl -f debug console events"
    ],
    [
      "Workers Traces",
      "Distributed timing spans like an RPC profiler",
      ["Sign-in takes four seconds. Is the delay in the database, the mail provider or your own code?","Pass a request ID through each service. Use a monotonic clock to log the start and duration of each operation.","Two calls can overlap, so adding their durations can exaggerate the wait. Link each operation to its parent and draw the timings together.","Workers Traces displays those timed operations as spans on one request timeline. Follow the slow branch to see which call kept the phone waiting."],
      "Trace one slow sign-in and separate database latency from the time spent waiting for the email provider.",
      ["Login take four seconds. Database and mail service point at each other.","Grug give request one ID and time each job with steady clock.","Two jobs can run together. Add both times and Grug invent extra seconds, so draw jobs under caller on same clock.","Workers Traces put timed spans on request timeline. Grug see which branch kept phone waiting."],
      "Trace slow login. Separate database time from wait for email provider.",
      "workers/observability/traces/",
      "trace span profile latency waterfall timing RPC distributed performance slow"
    ],
    [
      "Workers metrics and analytics",
      "sar and aggregated access logs",
      ["The update service threw twice as many errors after lunch. Did it get worse or just busier?","Use awk to count requests and failures by minute in the access log. Compare the failure fraction with CPU data from sar.","Raw totals hide changes in traffic. Combine the same measurements across machines and line up equal periods before and after the release.","Workers metrics show invocations, errors and CPU time for one Worker. Zone analytics covers Workers traffic across a domain, which helps distinguish a broad spike from one service’s regression."],
      "Compare CPU time, request volume and failures before and after the latest deployment.",
      ["Twice as many errors after lunch. Also maybe twice as many humans.","Grug count requests and failures per minute with awk. Divide, then check CPU with sar.","One box tell small story. Add counts across boxes and compare same size windows before and after release.","Workers metrics show calls, errors and CPU time for one Worker. Zone analytics show traffic across domain, so Grug see how big lunch was."],
      "Compare CPU time, request volume and failures before and after deploy.",
      "workers/observability/metrics-and-analytics/",
      "sar awk dashboard graphs CPU time errors requests volume rate monitoring"
    ],
    [
      "Workers Analytics Engine",
      "An application event log queried with SQL",
      ["Which Ancestral build fails most often on Android? A site-wide error rate hides that answer.","Insert one row per download result into a Linux database. Use SELECT build, avg(failed) FROM downloads GROUP BY build with failed stored as zero or one.","The release list grows every week and reporting queries compete with gameplay. Put these events in a separate store that accepts new labels without a schema change for each build.","Workers Analytics Engine accepts custom events through writeDataPoint() and supports SQL queries. Group by platform and build, weighting sampled results with _sample_interval."],
      "Record download outcomes by platform and version. Compare failure rates across builds using _sample_interval to weight sampled rows.",
      ["One Android build eat downloads. Whole site average say everything lovely.","Grug save build and failure bit per try. SQL group by build and average bits.","New builds keep coming. Big report make game slow, so give events own place and store build as label.","Workers Analytics Engine take events with writeDataPoint(). Ask SQL by platform and build, and weight sampled rows with _sample_interval."],
      "Record platform, build and download result. Weight sampled rows with _sample_interval and compare failure rates.",
      "analytics/analytics-engine/",
      "SQL custom events dimensions labels cardinality usage writeDataPoint sampling"
    ]
  ]
});
