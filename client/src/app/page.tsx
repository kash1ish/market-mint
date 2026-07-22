import BuyerSell from "@/components/buyer/common/buyer-shell";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <BuyerSell>
      <header className="relative overflow-hidden">
        <div className="relative px-8 lg:px-[8vw] py-32 md:py-44 flex items-center justify-center">
          <div className="z-10 max-w-3xl text-center flex flex-col items-center gap-6">
            <h1 className="leading-none tracking-tight text-6xl md:text7xl lg:text-8xl">
              Go from <br className="sm:hidden" />
              <span className="whitespace-nowrap">0 to $1</span>
            </h1>
            <p className="text-xl lg:text-2xl max-w-md lg:max-w3xl">
              Anyone can earn their first dollar online. Just start with what
              you know, see what sticks, and get paid. It&apos;s that easy.
            </p>
            <div className="mt-2 w-full max-w-[384px] sm:max-w-auto flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Button
                asChild
                className="cursor-pointer hover:bg-[#ff90e8] hover:text-black text-white bg-black inline-flex w-full sm:w-auto items-center justify-center h-14 px-8 text-xl lg:h-16 lg:px-10 lg:text-xl rounded-none vorder border-black"
              >
                <Link href="/dashboard/products">Start Selling</Link>
              </Button>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0">
            <div className="hidden md:block absolute w-40 lg:w-48 h-40 lg:h-48 top-40 right-10 lg:right-45 rounded-full bg-[#ff90e8]/60 border-2 border-black" />
            <div className="absolute w-36 md:w-44 h-36 md:h-44 top-28 left-[-10vw] md:left-[3vw] rounded-full bg-yellow-300/70 border-2 border-black" />
            <div className="hidden sm:block absolute w-32 md:w-36 h-32 md:h-36 -top-8 right-[-4vw] md:right-[6vw] rounded-full bg-sky-300/70 border-2 border-black" />
            <div className="absolute w-40 md:w-44 h-40 md:h-44 top-[60%] right-[-14vw] sm:-right-16 lg:-right-12 rounded-full bg-emerald-300/70 border-2 border-black" />
            <div className="absolute w-44 md:w-56 h-44 md:h-56 top-[72%] -left-8 sm:left-12 md:-left-24 lg:-left-12 rounded-full bg-orange-300/70 border-2 border-black" />
          </div>
        </div>
      </header>
    </BuyerSell>
  );
}
