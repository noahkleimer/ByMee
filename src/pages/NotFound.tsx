import { Bo } from '../brand/Bo';
import { Button } from '../components/ui';
export default function NotFound() {
  return <div className="auth-wrap"><div className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
    <Bo state="sleepy" size={160} /><h1 className="h1">This page is off the path.</h1><p className="muted">The page you wanted is not here. Let's get you back to your lessons.</p><Button to="/learn" lg>Back to Learn</Button></div></div>;
}
