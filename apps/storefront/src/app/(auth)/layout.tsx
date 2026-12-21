export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="container grid min-h-[70dvh] place-items-center py-12"><div className="w-full max-w-md rounded-3xl bg-tile p-8 md:p-10">{children}</div></div>;
}
