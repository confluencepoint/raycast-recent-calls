export type RecentCall = {
  address: string;
  /** The name that the call history stored with the call. Can be empty. */
  storedName: string;
  /** Milliseconds since the Unix epoch. */
  date: number;
  /** Seconds. */
  duration: number;
  isOutgoing: boolean;
  isAnswered: boolean;
  /** 1 = phone, 8 = FaceTime Audio, 16 = FaceTime Video. */
  callType: number;
};

export type CallGroup = {
  /** Newest first. Never empty. */
  calls: RecentCall[];
};

const GROUP_GAP_MS = 90 * 60 * 1000;

export function isMissed(call: RecentCall): boolean {
  return !call.isOutgoing && !call.isAnswered;
}

function isSameDay(a: number, b: number): boolean {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

/**
 * Input is sorted newest first. A group breaks when the number or the direction changes,
 * or when the calls are on different days and 90 minutes or more apart.
 */
export function groupConsecutive(calls: RecentCall[], limit = 12): CallGroup[] {
  const groups: CallGroup[] = [];
  for (const call of calls) {
    const last = groups[groups.length - 1];
    const latest = last?.calls[0];
    const oldest = last?.calls[last.calls.length - 1];
    if (
      last &&
      latest &&
      oldest &&
      latest.address === call.address &&
      latest.isOutgoing === call.isOutgoing &&
      isMissed(latest) === isMissed(call) &&
      (isSameDay(oldest.date, call.date) || oldest.date - call.date < GROUP_GAP_MS)
    ) {
      last.calls.push(call);
    } else {
      groups.push({ calls: [call] });
    }
  }
  return groups.slice(0, limit);
}
