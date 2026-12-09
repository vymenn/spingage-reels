import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Reel01Zaafan, REEL01_FRAMES} from './Reel01Zaafan';
import {Reel02Rass, REEL02_FRAMES} from './Reel02Rass';
import {Reel03Sammawi, REEL03_FRAMES} from './Reel03Sammawi';
import {ReviewCount, REVIEW_COUNT_FRAMES} from './ReviewCount';
import {SpinGageCafe, SPINGAGE_CAFE_FRAMES} from './SpinGageCafe';
import {FPS, HEIGHT, WIDTH} from './config';

const size = {fps: FPS, width: WIDTH, height: HEIGHT};

registerRoot(() => (
  <>
    <Composition id="Reel01Zaafan" component={Reel01Zaafan} durationInFrames={REEL01_FRAMES} {...size} />
    <Composition id="Reel02Rass" component={Reel02Rass} durationInFrames={REEL02_FRAMES} {...size} />
    <Composition id="Reel03Sammawi" component={Reel03Sammawi} durationInFrames={REEL03_FRAMES} {...size} />
    <Composition id="ReviewCount" component={ReviewCount} durationInFrames={REVIEW_COUNT_FRAMES} {...size} />
    <Composition id="SpinGageCafe" component={SpinGageCafe} durationInFrames={SPINGAGE_CAFE_FRAMES} {...size} />
  </>
));
