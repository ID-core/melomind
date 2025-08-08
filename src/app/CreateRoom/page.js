
import { Suspense } from 'react';
import CreateRoomInner from './CreateRoomInner';

export default function CreateRoomPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreateRoomInner />
    </Suspense>
  );
}