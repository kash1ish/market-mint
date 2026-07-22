export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh">
      <div className="flex-1">
        <div className="mx-auto flex h-full max-w-2xl flex-col">{children}</div>
      </div>
      <div className="relative hidden w-[40vw] border-l border-zinc-200 lg:block bg-black">
        <div className="absolute inset-0 bg-gradient-to-br from-[#ff90e8]/40 to-black" />
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <span className="text-5xl font-bold tracking-tight text-white/20 select-none">
            MarketMint
          </span>
        </div>
      </div>
    </div>
  );
}
