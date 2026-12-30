import React from "react";
import { useLab } from "./store";
import {
  BottomNav,
  CreateForm,
  Eligibility,
  ManageDrawer,
  ManageIndex,
  Marquee,
  ProfilePanel,
  RaffleList,
  RoleToggle,
  TopNav,
  VersionSwitcher,
  Avatar,
} from "./ui";

function Views({ intro }: { intro: React.ReactNode }) {
  const { view } = useLab();
  if (view === "raffles") {
    return (
      <section>
        <div className="section-head"><h2>Raffles</h2></div>
        <RaffleList />
      </section>
    );
  }
  if (view === "create") return <CreateForm />;
  if (view === "manage") return <ManageIndex />;
  if (view === "profile") {
    return (
      <div className="stack">
        <ProfilePanel />
        <Eligibility />
      </div>
    );
  }
  return intro;
}

function V1() {
  return (
    <div className="shell v1">
      <header className="mast">
        <a className="wordmark" href="/v1">Exquisite</a>
        <TopNav />
        <div className="mast-end">
          <RoleToggle />
          <Avatar size={36} />
        </div>
      </header>
      <Views
        intro={
          <>
            <section className="hero hero-editorial">
              <div>
                <p className="kicker">HARTO community raffles</p>
                <h1>Giveaways, held like an exhibition.</h1>
                <p className="lede">Enter with your EXQUISITE roles. GTD and FCFS are drawn together, and the winner sheet stays in one format.</p>
              </div>
              <aside className="hero-note">
                <p className="kicker">On this page</p>
                <p>Four rows of collection art. Tap a piece to open its collection.</p>
              </aside>
            </section>
            <Marquee />
            <div className="split-home">
              <section>
                <div className="section-head"><h2>Open raffles</h2></div>
                <RaffleList />
              </section>
              <div className="stack">
                <ProfilePanel />
                <Eligibility />
              </div>
            </div>
          </>
        }
      />
    </div>
  );
}

function V2() {
  const { raffles } = useLab();
  const live = raffles.filter((r) => r.status === "LIVE").length;
  return (
    <div className="shell v2">
      <header className="mast glass">
        <a className="wordmark" href="/v2">Exquisite</a>
        <TopNav />
        <div className="mast-end">
          <RoleToggle />
          <Avatar size={32} />
        </div>
      </header>
      <Views
        intro={
          <>
            <section className="hero hero-app">
              <div>
                <p className="kicker">Collab manager desk</p>
                <h1>Live raffles, ready to manage.</h1>
              </div>
              <dl className="stat-row">
                <div><dt>Live</dt><dd className="num">{live}</dd></div>
                <div><dt>Raffles</dt><dd className="num">{raffles.length}</dd></div>
              </dl>
            </section>
            <Marquee />
            <div className="split-home">
              <section>
                <div className="section-head"><h2>Raffle desk</h2></div>
                <RaffleList />
              </section>
              <div className="stack">
                <Eligibility />
                <ProfilePanel />
              </div>
            </div>
          </>
        }
      />
      <BottomNav />
    </div>
  );
}

function V3() {
  return (
    <div className="shell v3">
      <header className="mast">
        <div>
          <p className="kicker">Harto atelier</p>
          <a className="wordmark" href="/v3">Exquisite</a>
        </div>
        <TopNav />
        <div className="mast-end">
          <RoleToggle />
          <Avatar size={36} />
        </div>
      </header>
      <Views
        intro={
          <>
            <section className="hero hero-paper">
              <h1>A collector house for community draws.</h1>
              <p className="lede">The art sits in front. Raffles, roles, and winner sheets stay quiet beside it.</p>
            </section>
            <Marquee />
            <div className="paper-grid">
              <section>
                <div className="section-head"><h2>Current editions</h2></div>
                <RaffleList />
              </section>
              <div className="stack">
                <ProfilePanel />
                <Eligibility />
              </div>
            </div>
          </>
        }
      />
    </div>
  );
}

export function App() {
  const { version } = useLab();
  return (
    <>
      <VersionSwitcher />
      {version === "v2" ? <V2 /> : version === "v3" ? <V3 /> : <V1 />}
      <ManageDrawer />
    </>
  );
}
