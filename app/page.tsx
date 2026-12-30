import { Autopilot } from "@/components/Autopilot";
import { Nav } from "@/components/Nav";
import { Stage } from "@/components/Stage";
import { Looks } from "@/components/sections/Looks";
import { Details } from "@/components/sections/Details";
import { Week } from "@/components/sections/Week";
import { Shop } from "@/components/sections/Shop";
import { Get } from "@/components/sections/Get";
import { OrderSheet } from "@/components/OrderSheet";
import { Why } from "@/components/sections/Why";
import { Benefits } from "@/components/sections/Benefits";
import { Company } from "@/components/sections/Company";
import { Future } from "@/components/sections/Future";
import { Facts } from "@/components/sections/Facts";
import { Footer, Join } from "@/components/sections/Join";

export default function Page() {
  return (
    <>
      <a href="#looks" className="sr-only z-[60] bg-lime p-3 text-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip the 3D shoe</a>
      <Autopilot />
      <Nav />
      <main>
        {/* See it first */}
        <div data-autoplay>
          <Stage />
          <Looks />
        </div>
        <Details />
        <Week />
        {/* Then buy it */}
        <Shop />
        <Get />
        {/* Read about it after */}
        <Why />
        <Benefits />
        <Company />
        <Future />
        <Facts />
        <Join />
      </main>
      <Footer />
      <OrderSheet />
    </>
  );
}
