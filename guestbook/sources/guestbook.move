module guestbook::guestbook;

const MAX_LENGHT: u64 = 300;

public struct Message has store {
    content: vector<u8>,
    author: address,
}

public struct GuestBook has key {
    id: UID,
    messages: vector<Message>,
    no_of_messages: u64,
}

fun init(ctx: &mut TxContext) {
    let guestbook: GuestBook = GuestBook {
        id: object::new(ctx),
        messages: vector::empty<Message>(),
        no_of_messages: 0,
    };

    sui::transfer::share_object(guestbook);
}

public fun post_message(message: Message, guestbook: &mut GuestBook) {
    vector::push_back(&mut guestbook.messages, message);
    guestbook.no_of_messages = guestbook.no_of_messages + 1;
}

public fun create_message(content: vector<u8>, ctx: &mut TxContext): Message {
    assert!(content.length() <= MAX_LENGHT, 1);
    let sender: address = ctx.sender();
    Message {
        content,
        author: sender,
    }
}
