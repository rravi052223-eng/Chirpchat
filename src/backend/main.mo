import List "mo:core/List";
import Iter "mo:core/Iter";
import Text "mo:core/Text";

actor {
  type Message = {
    id : Nat;
    sender : Text;
    text : Text;
    timestamp : Int;
  };

  let messages = List.fromArray<Message>([{
    id = 0;
    sender = "System";
    text = "Welcome to the chat room!";
    timestamp = 0;
  }]);
  var nextId = 1;

  let botResponses = {
    greetings = ["Hello!", "Hi there!", "Hey! How can I help?"];
    farewells = ["Goodbye!", "See you later!", "Take care!"];
    compliments = ["Thank you!", "That's very kind of you!", "I appreciate it!"];
    questions = ["That's a great question!", "Let me think about that.", "I'm not sure, but I'll try to help."];
    fallback = ["I'm not sure what you mean.", "Could you clarify?", "Let's talk about something else."];
  };

  public shared ({ caller }) func postMessage(username : Text, text : Text) : async [Message] {
    let userMsg : Message = {
      id = nextId;
      sender = username;
      text;
      timestamp = 0;
    };
    messages.add(userMsg);
    nextId += 1;

    let botMsg : Message = {
      id = nextId;
      sender = "ChatBot";
      text = determineBotReply(text);
      timestamp = 0;
    };
    messages.add(botMsg);
    nextId += 1;

    [userMsg, botMsg];
  };

  public query ({ caller }) func getMessages() : async [Message] {
    messages.reverse().toArray();
  };

  func determineBotReply(userText : Text) : Text {
    let lowerText = userText.toLower();

    func containsAny(text : Text, keywords : [Text]) : Bool {
      keywords.values().any(
        func(word) {
          text.contains(#text(word));
        }
      );
    };

    if (containsAny(lowerText, ["hello", "hi", "hey", "morning"])) {
      return randomResponse(botResponses.greetings);
    };

    if (containsAny(lowerText, ["bye", "goodbye", "later", "see ya"])) {
      return randomResponse(botResponses.farewells);
    };

    if (containsAny(lowerText, ["thanks", "thank you", "appreciate"])) {
      return randomResponse(botResponses.compliments);
    };

    if (lowerText.contains(#text("?")) or containsAny(lowerText, ["why", "how", "what", "when"])) {
      return randomResponse(botResponses.questions);
    };

    randomResponse(botResponses.fallback);
  };

  func randomResponse(responses : [Text]) : Text {
    responses[0];
  };
};
