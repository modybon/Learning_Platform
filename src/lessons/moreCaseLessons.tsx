import { Columns, Solution, Terms } from './parts'

export function RidesLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Two kinds of data</h2>
          <p>A ride app stores <strong>positions</strong> and <strong>trips</strong>, and they could hardly be more different.</p>
          <p>A position is overwritten every few seconds. If one gets lost, the next is already on its way. A trip is about money: it is written once, and it must never disappear.</p>
          <p>So positions belong in fast memory and trips in a database. Treating both the same makes one too slow or the other unsafe.</p>
        </section>
        <section>
          <h2>Do the numbers</h2>
          <p>40,000 drivers who each send a position every 4 seconds make 10,000 writes a second. Trips add only about 100.</p>
          <p>Nobody has done anything yet, and the system is already busy. The load comes from drivers who are waiting, not from passengers who are riding.</p>
        </section>
      </Columns>
      <h2>Who is nearby?</h2>
      <p>Comparing the distance to 40,000 drivers for each passenger takes too long. Divide the map into squares, and keep a list of drivers for each square. To find a car, look into the passenger’s square and the eight around it.</p>
      <Terms items={[
        ['Geohash', 'A short text for each square. Squares that begin with the same letters are usually close together.'],
        ['The edge', 'The nearest driver may be ten meters away, but in the next square. That is why you always check the neighbors.'],
        ['Size', 'Small squares in the city, large ones in the country. Otherwise some are crowded and most are empty.'],
        ['Real distance', 'A river can lie between two close points. Pick candidates by square, then compare travel times.'],
      ]} />
      <Columns>
        <section>
          <h2>One driver, one passenger</h2>
          <p>Two passengers can find the same driver at the same moment. The system offers the trip to a driver and marks them as reserved for some seconds, in one step that only one request can win.</p>
          <p>If the driver does not answer, the reservation ends by itself and the next one is asked.</p>
        </section>
        <section>
          <h2>The moving car</h2>
          <p>A passenger wants to see the car come closer. As in the chat, an open connection brings each new position to the phone.</p>
          <p>The driver’s position arrives at one server and the passenger is connected to another, so a message bus carries it across. The app draws a smooth line between two positions, so the car does not jump.</p>
        </section>
      </Columns>
      <Solution steps={[
        ['One small town', 'Users to one web server, web server to one database.'],
        ['The whole country', 'Choose map squares. Add a load balancer, 11 web servers and a cache for the positions.'],
        ['Watch it arrive', 'Load balancer to 2 chat servers. Web servers to a message bus, and the bus to the chat servers.'],
        ['Friday night', 'A 12th web server, a third chat server and one follower for the database.'],
      ]} />
    </>
  )
}

export function TicketsLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>The same seat</h2>
          <p>Ana and Ben both see that seat 12 is free. Both click. The program looks for Ana: free. It looks for Ben: also free. Then it saves both.</p>
          <p>This is a <strong>race condition</strong>. Each step was right, but between looking and saving the world had changed.</p>
        </section>
        <section>
          <h2>One step instead of two</h2>
          <p>Let the database do both at once: “Give seat 12 to Ana, <em>if it is still free</em>.” It handles these one after the other, and tells you how many rows it changed. For Ben the answer is zero, so he gets a friendly message.</p>
          <p>Two web servers cannot settle this between them. The decision has to be made in the one place that both of them ask.</p>
        </section>
      </Columns>
      <h2>Ways to sell a seat once</h2>
      <Terms items={[
        ['Conditional update', 'Change the row only if it is still free. Simple, quick, and enough in most cases.'],
        ['Lock', 'Hold the row while you work. Others have to wait, so never hold it while somebody types.'],
        ['Version number', 'Save only if nobody has changed the row since you read it. Good if conflicts are rare.'],
        ['Unique rule', 'The database refuses a second ticket for the same seat, whatever the program does. A good last defense.'],
      ]} />
      <Columns>
        <section>
          <h2>Holding a seat</h2>
          <p>Paying takes minutes. The seat is therefore marked as held until a certain time, such as 10 minutes from now. If the payment does not come, the seat is free again without anyone doing anything.</p>
          <p>And if a payment arrives twice, because the customer pressed the button again? Give each order an ID, so that the second attempt is recognized and nobody pays twice.</p>
        </section>
        <section>
          <h2>The rush at ten o’clock</h2>
          <p>Usually, you spread writes over shards. Here everybody wants the same concert, so they all meet on the same shard. This is a <strong>hot spot</strong>, and more machines do not help.</p>
          <p>So slow the people down instead. A waiting room gives everyone a number and lets in as many as the database can take. If a sale has 10,000 seats, there is no point in letting in half a million people at once.</p>
        </section>
      </Columns>
      <Solution steps={[
        ['A small theater', 'Users to one web server, web server to one database.'],
        ['Two clicks, one seat', 'Choose “Saving only if free”. Add a load balancer, 10 web servers and a cache for the seat maps.'],
        ['The sale opens', '15 web servers. They put buyers in a queue, and 2 workers save the reservations in the database.'],
        ['A second night', '27 web servers and one follower for the database.'],
      ]} />
    </>
  )
}

export function SyncLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Files and facts about files</h2>
          <p>A sync service has two jobs. It keeps large amounts of data, and it knows what that data means: names, folders, versions, and who may see what.</p>
          <p>The contents go into file storage. The facts about them, called <strong>metadata</strong>, go into a database. They are tiny in comparison, but without them the storage is a pile of nameless pieces.</p>
        </section>
        <section>
          <h2>Do the numbers</h2>
          <p>A presentation has 200 MB, and you correct one word. Uploading it again takes 20 seconds at 10 MB a second. If only the 5 MB that changed are sent, it takes half a second.</p>
          <p>Multiply that by 400 files a second, and it decides whether you need 80 GB or 2 GB a second of network capacity.</p>
        </section>
      </Columns>
      <h2>Blocks</h2>
      <p>The app cuts each file into blocks of a few megabytes and calculates a <strong>hash</strong> for each one, a short fingerprint of its content. Then it asks the server which fingerprints are new, and uploads only those.</p>
      <Terms items={[
        ['Small changes', 'One changed page means one or two new blocks, however large the file is.'],
        ['Lost connection', 'Blocks that have arrived stay there. The upload continues with the next one.'],
        ['Same content', 'If a hundred people store the same film, its blocks exist once. This is called deduplication.'],
        ['Old versions', 'A version is just a list of blocks. Keeping thirty versions costs little, since most blocks are shared.'],
      ]} />
      <Columns>
        <section>
          <h2>Straight to the storage</h2>
          <p>Web servers have nothing to do with the contents, so they should not carry them. The server checks who you are and signs a link that is valid for a few minutes. Your device uses it to upload the blocks straight to the storage.</p>
          <p>The order matters: blocks first, then the new version in the database. The other way round, a colleague might open a file whose contents are not there yet.</p>
        </section>
        <section>
          <h2>Two people, one file</h2>
          <p>Ana edits on a train without a connection. Ben changes the same file at the office. When Ana is back online, her change is based on version 7, but the server already has version 8.</p>
          <p>The server notices this and must not throw either away. The usual answer is a second file, “conflicted copy of Ana”. It is not elegant, but only a person can decide which text is right.</p>
        </section>
      </Columns>
      <Solution steps={[
        ['Two laptops', 'Users to one web server, and the web server to a database and to file storage.'],
        ['Large presentations', 'Choose changed blocks. Connect the users to the file storage and to a chat server, and the web server to the chat server.'],
        ['Everybody online', 'A load balancer in front of the web server and 6 chat servers. Web server to a message bus, bus to the chat servers.'],
        ['Not my thesis', 'A second web server, a seventh chat server and one follower for the database.'],
      ]} />
    </>
  )
}

export function SuggestionsLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>A race against fingers</h2>
          <p>People type a letter about every 200 ms. A suggestion that takes longer belongs to a word that has already changed. This is one of the few systems where speed is the whole feature.</p>
          <p>It is also a system with surprising traffic: a search for “weather berlin” can cause 14 requests before anybody presses Enter.</p>
        </section>
        <section>
          <h2>Do the work before</h2>
          <p>Looking through millions of past searches after each letter is hopeless. But the question is always the same: which ten popular searches begin with “wea”?</p>
          <p>So work out the answer for every beginning in advance and store the finished list. Answering is then one lookup, however many searches there are.</p>
        </section>
      </Columns>
      <h2>Fewer and faster requests</h2>
      <Terms items={[
        ['Wait a moment', 'The browser sends a request only after a short pause, such as 50 ms. Fast typists skip half of them.'],
        ['Remember', 'If somebody deletes a letter, the browser still has the last list and asks nobody.'],
        ['Share', 'Everyone who types “wea” gets the same list. Common beginnings can be kept in a CDN.'],
        ['Drop late ones', 'The answer for “we” may arrive after the one for “wea”. The browser must ignore it.'],
      ]} />
      <Columns>
        <section>
          <h2>A tree of letters</h2>
          <p>A classic structure for beginnings is the <strong>trie</strong>: a tree where each step down adds a letter. If each node stores its ten best endings, you walk down three letters and are done.</p>
          <p>A simple table with the beginning as its key does the same job, needs more space, and is easier to split over several machines.</p>
        </section>
        <section>
          <h2>Learning</h2>
          <p>Finished searches are counted in the background, and new lists are made every hour or so. That is a deliberate choice: nobody notices whether a list is an hour old, but everybody notices a slow one.</p>
          <p>Before a list goes out, a filter takes out insults, private data and things that only one person has searched for. A suggestion looks like something that <em>you</em> say, so mistakes are embarrassing.</p>
        </section>
      </Columns>
      <Solution steps={[
        ['A small shop', 'Users to one web server, web server to one database.'],
        ['Faster than typing', 'Choose lists made in advance. Users to a CDN and a load balancer, CDN to the load balancer, and 3 web servers behind it.'],
        ['New every hour', '7 web servers, a queue, and 2 workers that write totals to the database.'],
        ['The whole world', '17 web servers, a cache for the lists and one follower for the database.'],
      ]} />
    </>
  )
}
