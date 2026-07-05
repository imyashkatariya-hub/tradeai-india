import { redirect } from 'next/navigation';

// This tool was consolidated. Redirect old links to its new home.
export default function Page() {
  redirect('/tools/trade-intelligence');
}
