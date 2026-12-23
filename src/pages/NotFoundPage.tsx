import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="wrap py-20">
      <title>Page not found | Engineering lab</title>
      <h1 className="text-4xl">This page does not exist</h1>
      <Link to="/" className="btn mt-6 bg-accent text-[#10223a]">Go to the start page</Link>
    </div>
  )
}
