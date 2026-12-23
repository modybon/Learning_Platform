import { Columns, Terms } from './parts'

export function HttpLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>What is in a request</h2>
          <p>A request has a <strong>method</strong> that says what to do, a <strong>path</strong> that says what to do it to, <strong>headers</strong> with extra details, and sometimes a <strong>body</strong> with data.</p>
          <p>The response has a <strong>status code</strong>, its own headers and usually a body.</p>
        </section>
        <section>
          <h2>What an API is</h2>
          <p>An <strong>API</strong> is the set of requests a program accepts from other programs. It is an agreement: if you send this, you get that back.</p>
          <p>The practice API above follows <strong>REST</strong>, a common style in which paths name things (<code>/books/2</code>) and methods act on them.</p>
        </section>
      </Columns>
      <h2>Status codes come in families</h2>
      <Terms items={[
        ['200s: it worked', '200 OK, 201 Created, 204 No Content.'],
        ['300s: look elsewhere', '301 Moved Permanently, 304 Not Modified (use your cached copy).'],
        ['400s: fix the request', '400 Bad Request, 401 not signed in, 403 not allowed, 404 Not Found, 429 too many requests.'],
        ['500s: the server failed', '500 Internal Server Error, 503 Service Unavailable. Trying again later may work.'],
      ]} />
      <Columns>
        <section>
          <h2>Safe to repeat?</h2>
          <p>Networks lose messages, so clients try again. A request is <strong>idempotent</strong> if doing it twice leaves the server in the same state as doing it once.</p>
          <p>GET, PUT and DELETE are meant to be idempotent. POST is not: send the same POST twice in the lab and you get two books. For payments, clients often add an <strong>idempotency key</strong>, a unique id that lets the server spot a repeat.</p>
        </section>
        <section>
          <h2>Every request stands alone</h2>
          <p>HTTP is <strong>stateless</strong>. The protocol does not connect one request to the one before, so each must say who is asking, usually with a cookie or a token.</p>
          <p>This helps you grow. If every request carries what is needed, any server can answer it, and a load balancer is free to choose.</p>
        </section>
      </Columns>
    </>
  )
}
