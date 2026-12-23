import { Columns, Terms } from './parts'

export function CdnLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Distance cannot be optimised away</h2>
          <p>A signal needs time to cross an ocean, and opening a page takes several round trips. No amount of faster code or larger servers changes that.</p>
          <p>A <strong>content delivery network</strong> has servers in many cities, called <strong>edges</strong>. Users connect to one nearby, and it answers from its own copy whenever it can. Your own server is called the <strong>origin</strong>.</p>
        </section>
        <section>
          <h2>The first visitor fills the edge</h2>
          <p>Most CDNs store a file when somebody asks for it. The first request in a region goes all the way to the origin. After that, the copy at the edge serves everyone until it expires.</p>
          <p>So a CDN helps twice. Users get shorter trips, and the origin gets far fewer requests. If the edges answer 95%, the origin sees one request in twenty.</p>
        </section>
      </Columns>
      <h2>Telling caches what to do</h2>
      <p>The origin decides with the <code>Cache-Control</code> header on each response.</p>
      <Terms items={[
        ['public', 'Any cache may store it, including edges. For files that are the same for everyone.'],
        ['private', 'Only the user’s own browser may store it. For personal pages.'],
        ['no-store', 'Nobody may keep it. For secrets such as one-time codes.'],
        ['max-age=60', 'A stored copy may be used for 60 seconds.'],
      ]} />
      <Columns>
        <section>
          <h2>Publishing a new version</h2>
          <p>A <strong>purge</strong> tells the edges to drop their copies. It does not reach the browsers of your visitors, which may have stored the file too.</p>
          <p>The usual solution is a new name for each version, such as <code>app.4f2a.js</code>. No old copy can match a new name, so these files can be cached for a year. The page that mentions them gets a short lifetime.</p>
        </section>
        <section>
          <h2>What a CDN does not solve</h2>
          <p><strong>Personal pages.</strong> They come from the origin every time. The edge still helps a little, because the user connects to it nearby and it keeps a connection to the origin open.</p>
          <p><strong>Private data.</strong> Marking a personal page as public can show it to strangers. Check the headers of anything behind a login.</p>
          <p><strong>Writes.</strong> Orders and messages still travel to wherever your database is.</p>
        </section>
      </Columns>
    </>
  )
}
