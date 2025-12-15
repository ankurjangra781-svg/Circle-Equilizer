@Component
public class AudioWebSocketHandler extends BinaryWebSocketHandler {

  @Override
  protected void handleBinaryMessage(
      WebSocketSession session, BinaryMessage message) {

    String fakeTranscript = "listening...";
    session.sendMessage(new TextMessage(fakeTranscript)).subscribe();
  }
}
