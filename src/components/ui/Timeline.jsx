'use client';

// Legacy entry point used by the archived /v3 page. The time machine itself
// (version list + three.js travel sequence) lives in components/os.
import TimeMachine from '@/components/os/TimeMachine';

const Timeline = () => <TimeMachine variant="legacy" />;

export default Timeline;
