import { Columns, Terms } from './parts'

export function ClientServerLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>One asks, one answers</h2>
          <p>A <strong>client</strong> is a program that asks for something, such as a browser or a phone app. A <strong>server</strong> is a program that waits for requests and answers them.</p>
          <p>These are roles, not kinds of machine. When a web server asks a database for data, the web server is the client.</p>
        </section>
        <section>
          <h2>Why not keep it all on the client?</h2>
          <p>A server gives everyone the same shared data. Your messages are there whichever device you use, and your friends can see them too.</p>
          <p>It is also the only side you can trust. Users control their own devices and can change anything the client sends, so prices, passwords and permissions must be checked on the server.</p>
        </section>
      </Columns>
      <h2>What happens when you open a page</h2>
      <Terms items={[
        ['Find', 'The browser looks up the address of the server. The next lesson covers this.'],
        ['Connect', 'It opens a connection to that address, usually an encrypted one.'],
        ['Ask', 'It sends a request saying which page it wants.'],
        ['Answer', 'The server sends the page back. The browser then asks for the images and scripts that the page needs.'],
      ]} />
      <Columns>
        <section>
          <h2>No answer is the hard case</h2>
          <p>An error reply tells you what went wrong. Silence does not. The server might be down, the request might have been lost, or the work might be done and only the reply was lost.</p>
          <p>Clients therefore use a <strong>timeout</strong>: they stop waiting after a set time. Trying again is often fine, but only if doing the work twice causes no harm.</p>
        </section>
        <section>
          <h2>One server is a single point of failure</h2>
          <p>When you stopped the server in the lab, every client was stuck. If a whole system depends on one part, that part is a <strong>single point of failure</strong>.</p>
          <p>Much of system design is about removing them, for example by running several servers behind a load balancer.</p>
        </section>
      </Columns>
    </>
  )
}
