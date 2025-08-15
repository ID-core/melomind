// ZegoUIKitPrebuilt client-only helper for video/voice calls

export async function createZegoCall(
  roomId,
  userId,
  userName,
  containerId = "zego-container"
) {
  if (typeof window === "undefined") return; // Only run in browser

  const { default: ZegoUIKitPrebuilt } = await import("@zegocloud/zego-uikit-prebuilt");

  const appID = 142498335;
  const appSign = "30c46ca63bb354dc13e6556d1bbb0403b68742f7af08d7c5a8d2e86703ac62d0";

  const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
    appID,
    appSign,
    roomId,
    userId,
    userName
  );

  const zp = ZegoUIKitPrebuilt.create(kitToken);

  zp.joinRoom({
    container: document.getElementById(containerId),
    scenario: {
      mode: ZegoUIKitPrebuilt.VideoCall,
    },
    showScreenSharingButton: true,
    showPreJoinView: false,
    turnOnMicrophoneWhenJoining: true,
    turnOnCameraWhenJoining: true,
    showTextChat: true,
    showUserList: true,
    showLayoutButton: true,
    showPinButton: true,
    showLeaveButton: true,
    showRoomTimer: true,
  });
}

export default {
  createZegoCall,
};