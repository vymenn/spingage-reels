import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Reel01Zaafan, REEL01_FRAMES} from './Reel01Zaafan';
import {FPS, HEIGHT, WIDTH} from './config';

registerRoot(() => <Composition id="Reel01Zaafan" component={Reel01Zaafan} durationInFrames={REEL01_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />);
