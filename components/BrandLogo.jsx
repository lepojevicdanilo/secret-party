export default function BrandLogo({ className = "" }) {
  return <img src="/logo.png" width="311" height="151" alt="Secret Party" className={"brand-logo " + className} />;
}
