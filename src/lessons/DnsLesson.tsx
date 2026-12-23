import { Columns, Terms } from './parts'

export function DnsLesson() {
  return (
    <>
      <Columns>
        <section>
          <h2>Names for people, addresses for machines</h2>
          <p>Networks deliver data to IP addresses such as <code>203.0.113.10</code>. People remember names. The <strong>Domain Name System</strong> turns one into the other.</p>
          <p>It also lets a site move. The name stays the same while the address behind it changes.</p>
        </section>
        <section>
          <h2>No single server knows everything</h2>
          <p>There are hundreds of millions of domains, so the work is divided. Each level knows only who to ask next, reading the name from right to left: <code>.com</code>, then <code>example.com</code>.</p>
          <p>Your browser does not do this itself. It asks a <strong>resolver</strong>, usually run by your internet provider or a public service, and the resolver does the rest.</p>
        </section>
      </Columns>
      <h2>Records you will meet</h2>
      <Terms items={[
        ['A and AAAA', 'The address for a name. A holds an IPv4 address and AAAA holds an IPv6 one.'],
        ['CNAME', 'Says that one name is another name for a second one. Often used to point at a hosting service.'],
        ['MX', 'Says which servers receive email for the domain.'],
        ['NS', 'Says which name servers are in charge of the domain.'],
      ]} />
      <Columns>
        <section>
          <h2>Caching makes it fast, and slow to change</h2>
          <p>Asking three servers for every visit would be slow, so browsers, operating systems and resolvers all remember answers. The <strong>TTL</strong> (time to live) says for how long.</p>
          <p>A long TTL means fewer lookups, but changes take longer to reach everyone. Before a planned move, lower the TTL, wait for the old one to run out, and then switch.</p>
        </section>
        <section>
          <h2>DNS in system design</h2>
          <p><strong>Sharing traffic.</strong> A name can have several addresses, and some DNS services give each user a server that is close to them.</p>
          <p><strong>Switching after a failure.</strong> DNS can point users to a backup site, but cached answers mean that some will keep trying the old one for a while.</p>
          <p><strong>If DNS fails, the site looks down.</strong> The servers may be healthy, but nobody can find them.</p>
        </section>
      </Columns>
    </>
  )
}
