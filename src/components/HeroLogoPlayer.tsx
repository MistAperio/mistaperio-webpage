import { Player } from "@remotion/player";
import { AnimatedLogo } from "./AnimatedLogo";

export function HeroLogoPlayer() {
  return (
    <Player
      component={AnimatedLogo}
      durationInFrames={58}
      fps={30}
      compositionWidth={400}
      compositionHeight={400}
      autoPlay
      loop
      muted
      controls={false}
      acknowledgeRemotionLicense
      className="hero-logo-player"
    />
  );
}
