// Gruppenbote: brings group messages from the IT English Gateway to the Virtlantis community.
// People touch the object once to subscribe. Every message then reaches them as an instant message, anywhere on the grid.
// The owner can also write in-world:  /7 Hello everyone!  (goes to Discord and to all subscribers)
// Setup: README.md in tools/nachrichten. Keep this script private: it contains your key.

string SERVER = "PASTE THE WEB APP ADDRESS HERE";   // ends with /exec
string SECRET = "PASTE SL_SCHLUESSEL HERE";
integer OWNER_CHANNEL = 7;
float PAUSE = 30.0;                                  // seconds between two checks

string SEP = "\n#~#\n";
integer gMenu;
integer gErrors;
key gPoll;
key gSay;

integer count() { return llLinksetDataCountFound("^s:"); }

label()
{
    llSetText("IT English group messages\nTouch to subscribe or unsubscribe\nSubscribers: " + (string)count(), <0.0, 0.7, 0.79>, 1.0);
}

poll()
{
    string last = llLinksetDataRead("last");
    if (last == "") last = "-1";
    gPoll = llHTTPRequest(SERVER + "?k=" + SECRET + "&after=" + last + "&c=" + (string)count(),
        [HTTP_METHOD, "GET", HTTP_BODY_MAXLENGTH, 16384], "");
}

deliver(string message)
{
    integer i;
    integer n = count();
    for (i = 0; i < n; i += 20)
    {
        list people = llLinksetDataFindKeys("^s:", i, 20);
        integer j;
        integer m = llGetListLength(people);
        for (j = 0; j < m; ++j)
            llInstantMessage((key)llGetSubString(llList2String(people, j), 2, -1), message);   // waits 2 seconds each time
    }
}

setup()
{
    gMenu = -1000000 - (integer)("0x" + llGetSubString((string)llGetKey(), 0, 5));
    llListen(gMenu, "", NULL_KEY, "");
    llListen(OWNER_CHANNEL, "", llGetOwner(), "");
    label();
    if (llSubStringIndex(SERVER, "https://script.google.com/") != 0)
    {
        llOwnerSay("Please open the script and fill in SERVER and SECRET.");
        return;
    }
    llSetTimerEvent(PAUSE);
    poll();
}

default
{
    state_entry() { setup(); }

    on_rez(integer p) { llResetScript(); }

    changed(integer c)
    {
        if (c & CHANGED_OWNER)
        {
            llLinksetDataReset();
            llResetScript();
        }
    }

    touch_start(integer n)
    {
        integer i;
        for (i = 0; i < n; ++i)
            llDialog(llDetectedKey(i), "\nGroup messages for IT English learners.\nSubscribe to get them as instant messages.", ["Subscribe", "Unsubscribe"], gMenu);
    }

    listen(integer channel, string name, key id, string text)
    {
        if (channel == OWNER_CHANNEL)
        {
            text = llStringTrim(text, STRING_TRIM);
            if (text == "") return;
            gSay = llHTTPRequest(SERVER + "?k=" + SECRET + "&say=" + llEscapeURL(text), [HTTP_METHOD, "GET"], "");
            return;
        }
        if (llGetAgentSize(id) == ZERO_VECTOR) return;   // only people, no objects
        string k = "s:" + (string)id;
        if (text == "Subscribe")
        {
            if (llLinksetDataWrite(k, "1") == LINKSETDATA_EMEMORY) llInstantMessage(id, "Sorry, the list is full.");
            else llInstantMessage(id, "Welcome! Group messages will arrive here. Touch the object again to unsubscribe.");
        }
        else if (text == "Unsubscribe")
        {
            llLinksetDataDelete(k);
            llInstantMessage(id, "Done. No more group messages.");
        }
        label();
    }

    timer() { poll(); }

    http_response(key request, integer status, list meta, string body)
    {
        if (request == gSay)
        {
            if (status != 200 || llSubStringIndex(body, "OK|") != 0) llOwnerSay("Message not sent: " + (string)status + " " + llGetSubString(body, 0, 80));
            else if (body == "OK|ok") llOwnerSay("Sent to Discord. Subscribers get it within a minute.");
            else llOwnerSay("Subscribers get it within a minute. Discord did not accept it.");
            return;
        }
        if (request != gPoll) return;
        if (status != 200 || llSubStringIndex(body, "GW1|") != 0)
        {
            ++gErrors;
            if (gErrors == 10) llOwnerSay("No contact with the Gateway for about 5 minutes: " + (string)status + " " + llGetSubString(body, 0, 80));
            return;
        }
        gErrors = 0;
        list parts = llParseStringKeepNulls(body, [SEP], []);
        llLinksetDataWrite("last", llGetSubString(llList2String(parts, 0), 4, -1));   // first remember, then send: never twice
        integer i;
        integer n = llGetListLength(parts);
        for (i = 1; i < n; ++i) deliver(llList2String(parts, i));
    }
}
