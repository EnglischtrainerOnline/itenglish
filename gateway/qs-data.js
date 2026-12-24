/* Quiz Zone: eigene Inhalte der Spielshows, die nicht mit den Lernfeld-Fragen arbeiten (window.GWData).
   Eine Zeile = ein Eintrag; Felder sind mit | getrennt. Zum Erweitern einfach Zeilen im gleichen Muster ergänzen. */
(function(){
"use strict";
function T(s){return s.trim().split("\n").map(function(l){return l.split("|").map(function(x){return x.trim();});});}
var D=window.GWData={};

/* 30 Acronym Arena: Abkürzung | echte Bedeutung | erfundene Bedeutung | wozu */
D.acro=T(`
CPU|Central Processing Unit|Computer Power Unit|It executes the instructions of programs.
RAM|Random Access Memory|Rapid Action Memory|It holds the data that programs are using right now.
ROM|Read-Only Memory|Run-Once Memory|Its content is normally not changed.
SSD|Solid-State Drive|Super Speed Disk|It stores data on memory chips without moving parts.
HDD|Hard Disk Drive|High Density Device|It stores data on spinning magnetic disks.
GPU|Graphics Processing Unit|General Performance Upgrade|It calculates images and many tasks in parallel.
USB|Universal Serial Bus|Unified System Board|It connects devices such as keyboards and drives.
BIOS|Basic Input/Output System|Board Internal Operating Software|It starts the hardware before the operating system loads.
UEFI|Unified Extensible Firmware Interface|Universal Electronic File Index|It is the modern successor of the classic BIOS.
LAN|Local Area Network|Linked Access Node|It connects devices in one building or office.
WAN|Wide Area Network|Wireless Access Network|It connects networks over long distances.
VLAN|Virtual Local Area Network|Verified Link Access Number|It divides one physical network into logical parts.
VPN|Virtual Private Network|Verified Password Number|It creates an encrypted tunnel through another network.
DNS|Domain Name System|Digital Network Security|It translates domain names into IP addresses.
DHCP|Dynamic Host Configuration Protocol|Direct Hardware Connection Port|It gives devices an IP address automatically.
HTTP|Hypertext Transfer Protocol|High Traffic Transport Program|Browsers use it to request web pages.
HTML|Hypertext Markup Language|High-Tech Modern Layout|It describes the structure of a web page.
CSS|Cascading Style Sheets|Computer Screen Settings|It controls the look of a web page.
SQL|Structured Query Language|System Quality Level|It is used to work with relational databases.
URL|Uniform Resource Locator|Universal Routing Link|It is the address of a resource on the web.
FTP|File Transfer Protocol|Fast Text Printer|It moves files between computers.
SSH|Secure Shell|System Safety Handler|It gives encrypted remote access to a command line.
TCP|Transmission Control Protocol|Total Connection Package|It delivers data reliably and in the right order.
UDP|User Datagram Protocol|Universal Data Port|It sends data quickly without checking delivery.
NAT|Network Address Translation|Network Access Token|It maps private IP addresses to a public one.
MAC (address)|Media Access Control|Main Adapter Code|It identifies a network interface.
API|Application Programming Interface|Automatic Program Installer|It lets two programs talk to each other.
IDE|Integrated Development Environment|Internal Data Editor|Developers write, run, and debug code in it.
SDK|Software Development Kit|System Download Key|It is a set of tools for building applications.
OOP|Object-Oriented Programming|Open Output Process|It organizes code in classes and objects.
CRUD|Create, Read, Update, Delete|Copy, Run, Undo, Download|These are the four basic operations on data.
JSON|JavaScript Object Notation|Joint System Output Network|It is a text format for exchanging data.
XML|Extensible Markup Language|Extra Memory Layer|It stores and transports structured data.
PDF|Portable Document Format|Printed Data File|It looks the same on every device.
SaaS|Software as a Service|Storage and Archive System|Users rent software and open it online.
IaaS|Infrastructure as a Service|Internet as a Standard|Customers rent virtual servers and storage.
SLA|Service Level Agreement|System Login Account|It defines the promised quality of a service.
KPI|Key Performance Indicator|Known Problem Information|It measures how well a goal is reached.
MFA|Multi-Factor Authentication|Main File Archive|It asks for more than one proof of identity.
2FA|Two-Factor Authentication|Two-File Access|It combines two different proofs of identity.
DDoS|Distributed Denial of Service|Direct Download of Software|Many computers overload a target together.
TLS|Transport Layer Security|Total Login System|It encrypts connections, for example to websites.
AES|Advanced Encryption Standard|Automatic Email Security|It is a widely used symmetric cipher.
RAID|Redundant Array of Independent Disks|Rapid Access to Internet Data|It combines several drives into one system.
NAS|Network Attached Storage|New Archive Server|It offers shared storage in a network.
SAN|Storage Area Network|Secure Access Node|It connects servers with block storage.
UPS|Uninterruptible Power Supply|Universal Power Socket|It keeps devices running during a power cut.
PSU|Power Supply Unit|Primary System Update|It supplies the parts of a PC with electricity.
PoE|Power over Ethernet|Port of Entry|A network cable carries data and electricity.
WLAN|Wireless Local Area Network|Web Login Access Name|Devices join it by radio instead of cable.
SSID|Service Set Identifier|Secure System ID|It is the name of a wireless network.
OCR|Optical Character Recognition|Online Code Reader|It turns pictures of text into editable text.
CMS|Content Management System|Central Memory Storage|Editors use it to manage websites.
CRM|Customer Relationship Management|Computer Repair Manual|It organizes contacts with customers.
ERP|Enterprise Resource Planning|Electronic Repair Program|It manages the main business processes of a company.
IoT|Internet of Things|Input of Text|Everyday objects are connected to a network.
AI|Artificial Intelligence|Automated Internet|Computers perform tasks that seem intelligent.
LLM|Large Language Model|Long Logic Method|It is trained on text and generates language.
CLI|Command-Line Interface|Client Login Interface|Users control a system by typing commands.
GUI|Graphical User Interface|General User ID|Users click windows, icons, and buttons.
FAQ|Frequently Asked Questions|Fast Answer Query|It collects common questions with answers.
IP|Internet Protocol|Internal Port|It addresses and routes data packets.
SMTP|Simple Mail Transfer Protocol|Secure Message Text Program|It sends email.
IMAP|Internet Message Access Protocol|Internal Mail Archive Program|It reads email that stays on the server.
`);

/* 31 Collocation Clash: Nomen | richtiges Verb | drei falsche Verben (mit Komma) | Deutsch | Beispielsatz */
D.colloc=T(`
a meeting|hold|perform, drive, give|eine Besprechung abhalten|We hold a short meeting every Monday.
an appointment|make|do, hang, build|einen Termin vereinbaren|I would like to make an appointment with a technician.
a break|take|do, hold, meet|eine Pause machen|Let's take a break before the next topic.
an exam|take|make, drive, meet|eine Prüfung ablegen|The trainees take an exam in summer.
a decision|make|do, meet, hit|eine Entscheidung treffen|The team has to make a decision today.
a mistake|make|do, build, meet|einen Fehler machen|Everyone can make a mistake.
attention|pay|give over, make, spend|aufpassen, beachten|Pay attention to the warning message.
a photo|take|make up, do, draw up|ein Foto machen|Please take a photo of the error message.
responsibility|take|carry on, make, wear|Verantwortung übernehmen|She takes responsibility for the project.
a password|reset|put back, turn back, set down|ein Passwort zurücksetzen|The help desk can reset a password.
a program|install|build in, set in, lay in|ein Programm installieren|You need admin rights to install a program.
a file|save|safe, spare, rescue|eine Datei speichern|Remember to save the file before you close it.
an email|send|post up, shoot down, throw|eine E-Mail senden|I will send an email with the details.
a phone call|make|do, lead, hold out|einen Anruf tätigen|I have to make a phone call first.
a problem|solve|dissolve, loosen, release|ein Problem lösen|The admin solved the problem in five minutes.
an error message|display|play, perform, exhibit|eine Fehlermeldung anzeigen|The screen displays an error message.
a ticket|open|unlock, break, unfold|ein Ticket eröffnen|Please open a ticket for this issue.
the computer|restart|new start, start back, begin again|den Computer neu starten|Have you tried to restart the computer?
an update|install|insert, mount, build|ein Update installieren|Windows installs the update at night.
a backup|create|found, invent, breed|eine Sicherung erstellen|The script creates a backup every evening.
data|enter|go in, walk in, step in|Daten eingeben|Enter the data in the form.
a connection|establish|erect, found, invent|eine Verbindung herstellen|The client establishes a connection to the server.
a cable|plug in|stick on, put up, hang out|ein Kabel einstecken|Plug in the cable and check the light.
a contract|sign|underline, autograph, write under|einen Vertrag unterschreiben|Both sides sign the contract.
an invoice|pay|count, spend, earn|eine Rechnung bezahlen|The customer paid the invoice on time.
an order|place|lay, sit, stand|eine Bestellung aufgeben|We placed an order for ten monitors.
a deadline|meet|hit on, arrive, hold in|eine Frist einhalten|We worked late to meet the deadline.
an agreement|reach|arrive, come, touch|eine Einigung erzielen|The two companies reached an agreement.
feedback|give|make, do, tell|Rückmeldung geben|The trainer gives feedback after each talk.
a presentation|give|speak, tell, lead|eine Präsentation halten|Tom gives a presentation about VLANs.
a question|ask|make, set up, bring|eine Frage stellen|You can ask a question at any time.
an experience|have|make, do, build|eine Erfahrung machen|I had a good experience with this tool.
experience|gain|make, win over, earn up|Erfahrung sammeln|During the internship he gained experience.
a requirement|meet|hit, catch, arrive|eine Anforderung erfüllen|The laptop meets all requirements.
code|write|type off, draw, compose out|Code schreiben|She writes code in Python.
a bug|fix|repair out, heal, cure|einen Programmfehler beheben|The developers fixed the bug yesterday.
a function|call|telephone, shout, ring|eine Funktion aufrufen|The program calls the function twice.
a user account|set up|sit up, build on, lay on|ein Benutzerkonto einrichten|I will set up a user account for the new colleague.
permission|grant|spend, rent, lend|eine Berechtigung erteilen|The admin granted permission to open the folder.
a server|run|walk, drive, go|einen Server betreiben|The company runs its own mail server.
a risk|assess|guess, taste, weigh up on|ein Risiko einschätzen|The security team assesses the risk.
notes|take|make down, do, write in|Notizen machen|Please take notes during the call.
a job interview|have|make, do, hold up|ein Vorstellungsgespräch haben|I have a job interview on Friday.
progress|make|do, take, go|Fortschritte machen|The project makes good progress.
the caller|put through|lay through, set through, bind|den Anrufer durchstellen|One moment, I will put the caller through.
a solution|find|meet, discover up, invent up|eine Lösung finden|Together we will find a solution.
a goal|achieve|arrive, get to, come to|ein Ziel erreichen|The team achieved its goal.
money|save|spare, safe, spend less|Geld sparen|Virtual servers help to save money.
`);

/* 32 False Friend Alarm: Satz | 1 = Falle, 0 = in Ordnung | richtig bzw. Übersetzung | Erklärung (Deutsch) */
D.ff=T(`
I become a new laptop next week.|1|I get a new laptop next week.|„become“ heißt „werden“. Bekommen = get.
Our chef wants to see the project plan.|1|Our boss wants to see the project plan.|„chef“ ist ein Koch. Chef = boss oder manager.
The actual version is 4.2, released today.|1|The current version is 4.2, released today.|„actual“ heißt „tatsächlich“. Aktuell = current.
Eventually we will need more memory, but maybe not.|1|We might need more memory.|„eventually“ heißt „schließlich, am Ende“. Eventuell = maybe, possibly.
Please control the settings again.|1|Please check the settings again.|„control“ heißt „steuern“. Kontrollieren = check.
I left my handy on the desk.|1|I left my cell phone on the desk.|„handy“ heißt „praktisch“. Handy = cell phone.
Can you borrow me your charger?|1|Can you lend me your charger?|„borrow“ heißt „sich etwas leihen“. Verleihen = lend.
We need a new beamer for the meeting room.|1|We need a new projector for the meeting room.|„Beamer“ ist im Deutschen ein Projektor, auf Englisch sagt man projector.
He is a very sensible person and cries easily.|1|He is a very sensitive person and cries easily.|„sensible“ heißt „vernünftig“. Sensibel = sensitive.
The provision for the sales team is five percent.|1|The commission for the sales team is five percent.|„provision“ heißt „Bereitstellung, Vorkehrung“. Provision = commission.
Please overtake my tasks while I am on vacation.|1|Please take over my tasks while I am on vacation.|„overtake“ heißt „überholen“. Übernehmen = take over.
I wrote the exam last week and I passed.|1|I took the exam last week and I passed.|Eine Prüfung schreiben (als Teilnehmer) = take an exam.
She works in the marketing since 2020.|1|She has worked in marketing since 2020.|Mit „since“ steht das Present Perfect, „marketing“ hat hier keinen Artikel.
I will send you the data until Friday at the latest.|1|I will send you the data by Friday at the latest.|„until“ = die ganze Zeit bis. Spätestens bis = by.
My new colleagues are very sympathetic and funny.|1|My new colleagues are very nice and funny.|„sympathetic“ heißt „mitfühlend“. Sympathisch = nice, likeable.
Is there a menu card for the canteen on the intranet?|1|Is there a menu for the canteen on the intranet?|„menu card“ gibt es so nicht. Speisekarte = menu.
We only buy from serious suppliers.|1|We only buy from reputable suppliers.|„serious“ heißt „ernst“. Seriös = reputable, trustworthy.
The fabric in Leipzig produces circuit boards.|1|The factory in Leipzig produces circuit boards.|„fabric“ heißt „Stoff“. Fabrik = factory.
I have a question to the invoice.|1|I have a question about the invoice.|Eine Frage zu etwas = a question about something.
The technician is on the phone and speaks with a costumer.|1|The technician is speaking with a customer.|„costumer“ ist ein Kostümbildner. Kunde = customer.
Our personal is on a training course today.|1|Our staff is on a training course today.|„personal“ heißt „persönlich“. Personal = staff, personnel.
We should spend one hour a week to a good cause.|1|We should donate one hour a week to a good cause.|„spend“ heißt „ausgeben, verbringen“. Spenden = donate.
The printer is in the first stock.|1|The printer is on the second floor (American English).|„stock“ heißt „Lagerbestand“. Stockwerk = floor. Im Amerikanischen ist der 1. Stock „second floor“.
The current version is 4.2.|0|Die aktuelle Version ist 4.2.|Richtig: aktuell = current.
Could you check the settings, please?|0|Könnten Sie bitte die Einstellungen prüfen?|Richtig: kontrollieren, prüfen = check.
I will get a new laptop next week.|0|Ich bekomme nächste Woche einen neuen Laptop.|Richtig: bekommen = get.
Our boss is on a business trip.|0|Unser Chef ist auf Geschäftsreise.|Richtig: Chef = boss.
May I borrow your charger?|0|Darf ich mir dein Ladegerät leihen?|Richtig: sich etwas leihen = borrow.
We eventually found the bug after three days.|0|Nach drei Tagen fanden wir den Fehler schließlich.|Richtig: „eventually“ = schließlich.
This tool is very handy.|0|Dieses Werkzeug ist sehr praktisch.|Richtig: „handy“ = praktisch.
It is sensible to use a password manager.|0|Es ist vernünftig, einen Passwortmanager zu benutzen.|Richtig: „sensible“ = vernünftig.
The actual cost was higher than the estimate.|0|Die tatsächlichen Kosten waren höher als die Schätzung.|Richtig: „actual“ = tatsächlich.
Please finish the report by Monday.|0|Bitte stelle den Bericht bis Montag fertig.|Richtig: Frist, spätestens bis = by.
The support line is open until 6 p.m.|0|Die Hotline ist bis 18 Uhr erreichbar.|Richtig: die ganze Zeit bis = until.
Can you take over my shift tomorrow?|0|Kannst du morgen meine Schicht übernehmen?|Richtig: übernehmen = take over.
She took the exam in May.|0|Sie hat die Prüfung im Mai abgelegt.|Richtig: eine Prüfung ablegen = take an exam.
The remote control lets you control the projector.|0|Mit der Fernbedienung steuert man den Projektor.|Richtig: „control“ = steuern.
We have ten monitors in stock.|0|Wir haben zehn Monitore auf Lager.|Richtig: „in stock“ = auf Lager.
He wants to become a developer.|0|Er möchte Entwickler werden.|Richtig: „become“ = werden.
Our staff will help you.|0|Unser Personal hilft Ihnen.|Richtig: Personal = staff.
This information is confidential.|0|Diese Informationen sind vertraulich.|Richtig: „information“ hat keinen Plural.
I have worked here since 2021.|0|Ich arbeite hier seit 2021.|Richtig: „since“ mit Present Perfect.
The projector in room 3 is broken.|0|Der Beamer in Raum 3 ist kaputt.|Richtig: Beamer = projector.
`);

/* 38 Emoji Decoder: Symbole | Lösung | drei falsche (mit ;) | Erklärung */
D.emoji=T(`
🔥🧱|firewall|hot spot; brick phone; burnout|fire + wall: it filters network traffic.
🐛🔨|bug fix|insect repair; hardware bug; web crawler|bug + hammer: repairing an error in a program.
🎣📧|phishing email|spam filter; mail server; fishing app|fishing + email: a fake message that steals data.
☁️💾|cloud storage|weather data; cloud computing; online backup tape|cloud + disk: files are saved on servers on the internet.
🔑📝|keyword|password; key account; login form|key + word: an important search term.
🖱️👉👉|double click|right click; drag and drop; scroll wheel|mouse + two clicks: it often opens a file.
🐴🛡️|Trojan horse|knight server; antivirus; horse power|a horse from Troy: malware that looks harmless.
🌐🕷️|web crawler|web server; network bug; spider cable|web + spider: a program that visits web pages automatically.
🍪⚙️|cookie settings|baking app; browser cache; machine code|cookie + gear: users decide which cookies a site may use.
🧠💻|artificial intelligence|mind map; memory card; computer science|brain + computer: machines that seem to think.
📶🚫|no signal|low battery; airplane ticket; silent mode|signal bars + no: the device has no network.
🔋🪫|low battery|fast charging; power supply; battery pack|full to empty: the device needs power soon.
🗑️📂|delete a folder|recycle paper; open a file; rename a folder|trash can + folder: the folder is removed.
⬇️📄|download a file|scroll down; upload a file; print a page|down + file: data moves to the local device.
⬆️☁️|upload to the cloud|download from the cloud; rising costs; software upgrade|up + cloud: data moves to an online server.
👤🔒|locked account|private message; key user; secure server|user + lock: the person cannot log in.
🔐🔢|PIN code|binary code; IP address; serial number|lock + numbers: a short secret number.
🌍📍|GPS location|web page; global network; domain name|world + pin: the position of a device.
📸🖥️|screenshot|webcam; video call; photo printer|photo + screen: a picture of what the monitor shows.
🐍👩‍💻|Python developer|snake game; zoo database; Java class|snake + coder: a person who programs in Python.
☕👨‍💻|Java developer|coffee break; Python developer; home office|coffee + coder: Java is also a word for coffee.
🐧💿|Linux distribution|Windows setup; cold storage; music CD|penguin + disk: Tux the penguin is the Linux mascot.
🏠💼|home office|house server; property manager; travel bag|home + briefcase: working from home.
🤖💬|chatbot|voicemail; robot arm; group chat|robot + speech: a program that talks to users.
👀🔐|shoulder surfing|eye scan; two-factor login; screen lock|eyes + lock: someone watches while you type a password.
📅⏰|deadline|birthday; overtime; time zone|calendar + alarm: the last possible moment.
🧊🖥️|frozen screen|cooling system; dark mode; cold boot|ice + screen: the computer does not react.
♻️💻|recycled computer|restart; loop; software update|recycling + computer: old hardware is reused, that is green IT.
💥🖥️|system crash|pixel error; power button; blue light|explosion + computer: the system suddenly stops working.
🐢📶|slow connection|green energy; turtle graphics; wireless mouse|turtle + signal: pages load very slowly.
🎭🌐|website spoofing|theater website; dark web; user interface|mask + web: a fake site that looks like a real one.
🧪✅|test passed|safe chemicals; checklist; lab computer|test tube + check mark: the software works as expected.
👥👨‍💻👩‍💻|pair programming|user group; code review by robots; online dating|two people write code together on one computer.
🌳📁|directory tree|paperless office; forest server; green folder|tree + folder: folders and subfolders as a structure.
🚀📦|software release|space data; delivery drone; compressed file|rocket + package: a new version is launched.
📞😡|angry caller|broken phone; hot line cable; loud ringtone|phone + anger: stay calm and polite.
🐳📦|Docker container|water cooling; big data; shipping company|whale + box: the whale is the logo of Docker.
💧📊|data leak|water damage; bar chart; liquid cooling|drop + data: secret information gets out.
🐝🍯🪤|honeypot|bug tracker; sweet spot; mousetrap|a sweet trap: a fake system that attracts attackers.
`);

/* 47 Odd One Out: vier Begriffe (der erste ist der falsche; wird gemischt) | Grund */
D.odd=T(`
printer; mouse; keyboard; scanner|A printer is an output device. The others are input devices.
monitor; microphone; webcam; touchpad|A monitor is an output device. The others are input devices.
RAM; SSD; hard disk; USB stick|RAM loses its data without power. The others keep it.
Python; HTML; CSS; Markdown|Python is a programming language. The others describe content or style.
Windows; Firefox; Chrome; Safari|Windows is an operating system. The others are browsers.
Excel; Linux; macOS; Windows|Excel is an application. The others are operating systems.
router; phishing; ransomware; spyware|A router is a network device. The others are security threats.
HDMI; Ethernet; Wi-Fi; Bluetooth|HDMI carries pictures and sound to a screen. The others connect devices in a network.
MySQL; Git; Subversion; Mercurial|MySQL is a database system. The others are version control systems.
JPEG; MP3; WAV; FLAC|JPEG is an image format. The others are audio formats.
MP4; PNG; GIF; JPEG|MP4 is a video format. The others are image formats.
SMTP; HTTP; HTTPS; WebSocket|SMTP sends email. The others are used by websites.
DHCP; SMTP; IMAP; POP3|DHCP assigns IP addresses. The others are mail protocols.
byte; hertz; megahertz; gigahertz|A byte measures data. The others measure frequency.
watt; byte; kilobyte; terabyte|A watt measures power. The others measure data.
Scrum Master; daily scrum; sprint review; retrospective|The Scrum Master is a person. The others are meetings.
invoice; laptop; tablet; smartphone|An invoice is a document. The others are devices.
firewall; keyboard; mouse; headset|A firewall protects a network. The others are peripherals.
password; fingerprint; face; iris|A password is something people know. The others are biometric features.
SELECT; if; while; for|SELECT is an SQL command. The others control the flow of a program.
integer; loop; condition; function call|An integer is a data type. The others are parts of the program flow.
array; string; integer; Boolean|An array holds several values. The others are single value types.
CPU; antivirus; backup; encryption|The CPU is hardware. The others protect data.
coaxial cable; Wi-Fi; Bluetooth; NFC|A coaxial cable needs a wire. The others are wireless.
star; token; ring; bus|A token is a data element. The others are network topologies.
fan; graphics card; sound card; network card|A fan cools the PC. The others are expansion cards.
apprentice; printer; projector; plotter|An apprentice is a person. The others are output devices.
JavaScript; MongoDB; PostgreSQL; MariaDB|JavaScript is a programming language. The others are database systems.
Kanban board; server; client; switch|A Kanban board organizes work. The others are part of a network.
save; delete; erase; remove|"Save" keeps data. The others take data away.
increase; reduce; decrease; lower|"Increase" means to go up. The others mean to go down.
slow; quick; fast; rapid|"Slow" is the opposite of the other three words.
customer; supplier; vendor; provider|A customer buys. The others sell or deliver.
virtual machine; paper; toner; ink|A virtual machine is software. The others are printer supplies.
IPv4; Windows 10; Windows 11; Ubuntu|IPv4 is a protocol. The others are operating systems.
offer; hardware; software; firmware|An offer is a business document. The others belong to a computer system.
`).map(function(r){var o=r[0].split(";").map(function(x){return x.trim();});return {o:o,e:r[1]};});

/* 43 Fact or Fake: Aussage | 1 = Fact, 0 = Fake | Erklärung */
D.fact=T(`
The first computer mouse was made of wood.|1|Douglas Engelbart's prototype from the 1960s had a wooden case.
A computer with macOS or Linux can never get malware.|0|There is malware for every common operating system, even if Windows is attacked more often.
Private browsing mode hides your activity from your internet provider.|0|It mainly stops the browser from saving history and cookies on the device.
The first text message said "Merry Christmas".|1|Neil Papworth sent it in December 1992.
More megapixels always mean better photos.|0|The sensor, the lens, and the software matter as well.
Emptying the recycle bin destroys the data at once.|0|The space is only marked as free. Special tools can often restore files.
Email is older than the World Wide Web.|1|Network email started in 1971, the web around 1990.
A padlock in the browser proves that a website is honest.|0|It only shows that the connection is encrypted. Fake sites can have it, too.
QWERTZ and QWERTY keyboards differ in the position of Y and Z.|1|On German keyboards, Y and Z change places.
You must always empty a modern smartphone battery completely before charging.|0|Lithium-ion batteries prefer partial charges.
The internet and the World Wide Web are the same thing.|0|The web is one service on the internet. Email is another one.
The word "robot" comes from a Czech play.|1|Karel Čapek used it in the play "R.U.R." from 1920.
One terabyte is smaller than one gigabyte.|0|One terabyte is 1,000 gigabytes.
The @ sign was chosen for email by Ray Tomlinson.|1|He used it in 1971 to separate the user name from the computer.
Closing all apps on a phone always saves battery.|0|Restarting apps again and again can use even more energy.
Wi-Fi is a brand name.|1|A marketing company created the name for the wireless standard. It was not planned as an abbreviation.
Every computer works internally with the digits 0 to 9.|0|Digital computers work with binary digits, 0 and 1.
Bluetooth is named after a king.|1|Harald Bluetooth was a Danish king in the 10th century.
A strong password can be a long phrase.|1|Length makes a password hard to guess, for example several random words.
Large language models always give correct answers.|0|They can invent facts, so important information must be checked.
Magnets can damage data on a classic hard disk.|1|Hard disks store data magnetically. Strong magnets are a risk.
Magnets easily delete an SSD.|0|SSDs store data as electrical charges, not magnetically.
The Apollo 11 guidance computer was less powerful than a modern smartphone.|1|A smartphone has far more memory and speed.
Two-factor authentication means typing the same password twice.|0|It combines two different proofs, for example a password and a code.
The first version of Windows was released in 1985.|1|Windows 1.0 came out in November 1985.
Linux was created by Bill Gates.|0|Linus Torvalds started the Linux kernel in 1991.
HTML is a programming language like Java.|0|HTML is a markup language. It describes structure.
Java and JavaScript are the same language.|0|They are different languages with similar names.
A USB stick from the street is safe if the antivirus is active.|0|It can contain new malware or even damage the computer. Never plug it in.
A backup on the same hard disk protects against a disk failure.|0|If the disk breaks, the original and the backup are lost.
IPv6 addresses are longer than IPv4 addresses.|1|IPv6 uses 128 bits, IPv4 uses 32 bits.
Ada Lovelace wrote about computer programs in the 19th century.|1|Her notes on the Analytical Engine were published in 1843.
Restarting a device can really solve many problems.|1|It clears the memory and starts all services again.
A VPN makes a user completely anonymous.|0|The VPN provider, cookies, and logins can still identify a person.
The Cloud needs no physical hardware.|0|Cloud services run on servers in real data centers.
The symbol of the operating system Linux is a penguin.|1|The mascot is called Tux.
Incoming emails can show a false sender name.|1|This trick is called spoofing.
Fiber-optic cables carry data as light.|1|Light travels through very thin glass or plastic fibers.
A higher ping is better for online games.|0|A high ping means a long delay. Players want a low ping.
The save icon in many programs shows a floppy disk.|1|The symbol is still used although floppy disks have almost disappeared.
Cookies are small programs that destroy files.|0|Cookies are small text data that websites save in the browser.
Personal data in the EU is protected by the GDPR.|1|The General Data Protection Regulation applies since May 2018.
A computer virus can infect humans.|0|It is only software.
Screens with dark mode can save energy on OLED displays.|1|Black OLED pixels are switched off.
`);

/* 41 Two Truths and a Bug: wahr | wahr | falsch | Erklärung */
D.two=T(`
A router connects different networks.|A switch connects devices in one network.|A hub encrypts all data in a network.|A hub simply repeats signals to every port. It encrypts nothing.
RAM is fast.|RAM is temporary memory.|RAM keeps its data without power.|RAM is volatile: the data is lost without power.
An SSD has no moving parts.|An SSD is usually faster than an HDD.|An SSD needs a spinning disk.|SSDs use flash memory chips.
Phishing often uses fake emails.|Phishing can happen by text message.|Phishing is a method to clean a hard disk.|Phishing tries to steal passwords and other data.
DNS translates names into IP addresses.|A domain name is easier to remember than an IP address.|DNS prints documents in the network.|Printing is not a task of DNS.
A strong password is long.|A password manager stores passwords.|One password for all accounts is the safest method.|If one account is hacked, all others are in danger.
Python uses indentation for blocks.|Python is an interpreted language.|Python programs only run on Windows.|Python runs on many operating systems.
Scrum works in sprints.|The product owner manages the product backlog.|The Scrum Master is the boss of the developers.|The Scrum Master supports the team but is not its boss.
The CPU executes instructions.|The motherboard connects the components.|The power supply stores the documents of the user.|Documents are stored on a drive.
Git saves versions of files.|A branch lets people work in parallel.|A commit deletes the whole project.|A commit records changes.
SQL can read data from tables.|A primary key identifies a row.|A primary key can exist several times in one table.|Primary key values must be unique.
HTML describes structure.|CSS describes style.|CSS is a database.|CSS is a style sheet language.
Virtual machines share physical hardware.|A hypervisor manages virtual machines.|A virtual machine can be touched with the hands.|It exists only as software.
An invoice asks for payment.|An offer describes a price before the order.|A delivery note is a kind of password.|A delivery note lists the delivered goods.
HTTPS encrypts the connection.|HTTPS uses port 443 by default.|HTTPS makes every website honest.|Criminals can use HTTPS as well.
DHCP can assign IP addresses.|A static IP address does not change automatically.|DHCP repairs broken cables.|DHCP only configures network settings.
A UPS helps during a power cut.|A UPS contains a battery.|A UPS makes the internet faster.|It only supplies power for a limited time.
Open-source code can be read by everyone.|Linux is open source.|Open-source software has no license.|Open-source software also has license rules.
A backup is a copy of data.|A restore test shows if a backup works.|RAID replaces every backup.|RAID does not help against deleted files or ransomware.
Fiber-optic cables use light.|Copper cables use electrical signals.|Wi-Fi uses water waves.|Wi-Fi uses radio waves.
A ticket describes a problem.|A ticket can have a priority.|A ticket is always closed before the work begins.|It is closed after the problem is solved.
Encryption makes data unreadable for others.|A key is needed for decryption.|Encryption makes every file smaller.|Encryption protects data. Making files smaller is compression.
A loop repeats code.|A variable stores a value.|A comment changes the result of a program.|Comments are ignored when the program runs.
Two-factor login uses two proofs.|A fingerprint is a biometric feature.|A fingerprint is easy to change.|People cannot change a fingerprint like a password.
Bluetooth works over short distances.|Bluetooth can connect headphones.|Bluetooth needs a cable.|Bluetooth is wireless.
The GDPR protects personal data.|An email address with a name is personal data.|The GDPR forbids all computers in offices.|It sets rules for using personal data.
A firewall filters traffic.|A firewall can block ports.|A firewall cools the server room.|Cooling is the task of the air conditioning.
A server offers services.|A client uses services.|A server can never be a normal PC.|Even a normal PC can work as a server.
An IP address identifies a device in a network.|IPv4 addresses have four numbers.|An IPv4 number can be 999.|Each number goes from 0 to 255.
Agile teams welcome feedback.|Kanban shows work on a board.|Kanban is a brand of keyboard.|Kanban is a method to organize work.
`);

/* 22 Rank the Stack: Aufgabe | vier Begriffe in richtiger Reihenfolge (mit ;) | Erklärung */
D.rank=T(`
From smallest to largest unit|byte; kilobyte; megabyte; gigabyte|Each step is about 1,000 times larger.
From smallest to largest unit|gigabyte; terabyte; petabyte; exabyte|Each step is about 1,000 times larger.
From fastest to slowest memory|CPU register; cache; RAM; hard disk|The closer to the CPU, the faster the memory.
From the lowest to the highest OSI layer|Physical; Data Link; Network; Transport|These are layers 1 to 4.
From the lowest to the highest OSI layer|Transport; Session; Presentation; Application|These are layers 4 to 7.
From oldest to newest Windows version|Windows 95; Windows XP; Windows 7; Windows 11|1995, 2001, 2009, and 2021.
From oldest to newest language|COBOL; C; Java; Go|1959, 1972, 1995, and 2009.
From lowest to highest port number|SSH; SMTP; HTTP; HTTPS|22, 25, 80, and 443.
From slowest to fastest Ethernet|10BASE-T; Fast Ethernet; Gigabit Ethernet; 10 Gigabit Ethernet|10, 100, 1,000, and 10,000 megabits per second.
From smallest to largest storage|floppy disk (1.44 MB); CD (700 MB); DVD (4.7 GB); Blu-ray disc (25 GB)|The values are for one layer.
From first to last step of a support call|greet the caller; describe the problem; test a solution; close the ticket|Close the ticket only when the problem is solved.
From first to last step of a purchase|request for quotation; offer; order; invoice|The invoice usually comes with or after the delivery.
From first to last phase|requirements; design; implementation; maintenance|This is the order in the waterfall model.
From oldest to newest invention|telephone; transistor; World Wide Web; smartphone with touchscreen|1876, 1947, around 1990, and 2007 (iPhone).
From smallest to largest binary number|0011; 0101; 1000; 1111|3, 5, 8, and 15.
From smallest to largest network|PAN; LAN; MAN; WAN|Personal, local, metropolitan, and wide area network.
From lowest to highest priority|question about a feature; one slow PC; printer down for a department; whole company offline|The more people cannot work, the higher the priority.
From shortest to longest key|DES (56 bit); AES-128; AES-192; AES-256|The numbers show the key length in bits.
From least to most often|never; sometimes; often; always|These adverbs show frequency.
From oldest to newest company|IBM; Microsoft; Google; Facebook|1911, 1975, 1998, and 2004.
From first to last step in Git|edit a file; git add; git commit; git push|Changes are staged, saved, and then sent to the remote server.
From first to last step when a PC starts|press the power button; self-test (POST); load the operating system; log in|The firmware tests the hardware first.
From smallest to largest hexadecimal number|9; A; F; 10|In decimal: 9, 10, 15, and 16.
From smallest to largest screen|smartwatch; smartphone; tablet; desktop monitor|These are typical sizes.
From cheapest to most expensive total|3 cables at €9; 2 mice at €20; 1 keyboard at €55; 4 headsets at €25|€27, €40, €55, and €100.
From oldest to newest medium|punched card; floppy disk; CD-ROM; USB flash drive|The USB flash drive came around the year 2000.
`).map(function(r){return {q:r[0],o:r[1].split(";").map(function(x){return x.trim();}),e:r[2]};});

/* 23 Higher or Lower: Stapel mit Wert und Einheit */
D.hilo=[
 {t:"Default port numbers",u:"port",d:T(`
SSH|22
FTP control|21
SMTP|25
DNS|53
HTTP|80
POP3|110
IMAP|143
HTTPS|443
NTP|123
LDAP|389
SMB|445
RDP|3389
MySQL|3306
PostgreSQL|5432
Telnet|23
IMAP over TLS|993
Microsoft SQL Server|1433
`)},
 {t:"Release or launch year",u:"",d:T(`
Windows 95|1995
Windows XP|2001
first iPhone|2007
Wikipedia|2001
YouTube|2005
Windows 11|2021
IBM PC|1981
Commodore 64|1982
Apple Macintosh|1984
Google founded|1998
Microsoft founded|1975
Python 1.0|1994
Java 1.0|1996
Docker|2013
first Raspberry Pi|2012
Bitcoin network|2009
ChatGPT|2022
Git|2005
`)},
 {t:"Maximum data rate of the standard",u:"Mbit/s",d:T(`
USB 1.1|12
USB 2.0|480
USB 3.0|5000
USB4 (first version)|40000
Fast Ethernet|100
Gigabit Ethernet|1000
10 Gigabit Ethernet|10000
SATA III|6000
Classic Ethernet 10BASE-T|10
Wi-Fi 802.11b|11
Wi-Fi 802.11g|54
Wi-Fi 4 (802.11n)|600
Wi-Fi 6 (802.11ax)|9608
Thunderbolt 5 (symmetric)|80000
`)},
 {t:"Length in bits",u:"bits",d:T(`
nibble|4
byte|8
VLAN ID|12
port number|16
IPv4 address|32
MAC address|48
DES key|56
IPv6 address|128
SHA-1 hash|160
AES-192 key|192
SHA-256 hash|256
SHA-512 hash|512
RSA-2048 key|2048
IPv4 header field "Time to Live"|8
`)},
 {t:"Powers of two and number systems",u:"",d:T(`
2 to the power of 5|32
2 to the power of 7|128
2 to the power of 10|1024
hexadecimal FF|255
hexadecimal 1F|31
hexadecimal 64|100
binary 1010|10
binary 1111|15
binary 100000|32
2 to the power of 8|256
hexadecimal 200|512
binary 1100100|100
2 to the power of 6|64
hexadecimal 7E|126
`)}
];

/* 24 Closest Byte: Frage | Zahl | Einheit | Erklärung */
D.est=T(`
How many bits are in 1 kilobyte (1,000 bytes)?|8000|bits|One byte has 8 bits.
How many usable host addresses does a /24 network have?|254|hosts|256 addresses minus network and broadcast address.
How many usable host addresses does a /26 network have?|62|hosts|64 addresses minus 2.
How many different values can one byte have?|256|values|2 to the power of 8.
How many seconds does it take to download 1 GB at 100 Mbit/s (without overhead)?|80|seconds|1 GB is 8,000 megabits. 8,000 / 100 = 80.
How many minutes per year may a service be down with 99.9 % availability?|526|minutes|0.1 % of 525,600 minutes is about 526 minutes.
How many hours per year may a service be down with 99 % availability?|88|hours|1 % of 8,760 hours is 87.6 hours.
How many keys does a full-size German PC keyboard have?|105|keys|The standard ISO layout has 105 keys.
How many pixels does a Full HD screen have?|2073600|pixels|1920 times 1080.
In which year was the first email sent over a network?|1971|year|Ray Tomlinson sent it on the ARPANET.
In which year did IBM introduce the IBM PC?|1981|year|The IBM 5150 came out in August 1981.
How many well-known ports are there (0 to 1023)?|1024|ports|Port 0 counts, so there are 1,024.
What is the highest port number?|65535|port|A port number has 16 bits: 65,536 values, starting with 0.
How many VLAN IDs can the 12-bit field show in theory?|4096|IDs|2 to the power of 12.
How many characters does 7-bit ASCII have?|128|characters|2 to the power of 7.
What is binary 11111111 as a decimal number?|255|number|128+64+32+16+8+4+2+1.
What is hexadecimal 3E8 as a decimal number?|1000|number|3 x 256 + 14 x 16 + 8.
How many megabytes does a CD-ROM usually store?|700|MB|Most CDs hold 650 to 700 MB.
How many meters long may a copper Ethernet channel be?|100|meters|This is the limit for twisted-pair cable.
How many working hours are in a project with 4 people, 10 days, and 8 hours a day?|320|hours|4 x 10 x 8.
How many kilowatt-hours does a 300-watt server use in 30 days?|216|kWh|0.3 kW x 24 h x 30 days.
What is 19 % VAT on a net price of €850?|161.5|euros|850 x 0.19.
How many licenses are needed for 8 teams with 12 people each and 5 spares?|101|licenses|8 x 12 + 5.
How many usable terabytes does RAID 5 with four 4 TB drives have?|12|TB|One drive is needed for parity: 3 x 4 TB.
How many usable terabytes does RAID 10 with six 2 TB drives have?|6|TB|Half of the 12 TB is used for the mirror.
How many different combinations does a 4-digit PIN have?|10000|combinations|From 0000 to 9999.
How many bytes does a MAC address have?|6|bytes|48 bits divided by 8.
How many IPv4 addresses exist in theory, in millions?|4295|million|2 to the power of 32 is about 4.29 billion.
How many frames does a 2-minute video at 25 frames per second have?|3000|frames|120 seconds x 25.
How many photos of 4 MB fit on a 64 GB card (1 GB = 1,000 MB)?|16000|photos|64,000 / 4.
How many cables are needed if 5 computers are fully meshed?|10|cables|n x (n - 1) / 2 = 5 x 4 / 2.
`).map(function(r){return {q:r[0],n:+r[1],u:r[2],e:r[3]};});

/* 25 Timeline Showdown: Jahr | Ereignis (jedes Jahr nur einmal) */
D.time=T(`
1843|Ada Lovelace's notes on the Analytical Engine are published
1876|Alexander Graham Bell receives a patent for the telephone
1941|Konrad Zuse presents the Z3 computer
1946|The ENIAC computer is shown to the public
1947|The transistor is invented at Bell Labs
1956|IBM introduces the first hard disk system
1958|Jack Kilby shows the first integrated circuit
1964|IBM announces the System/360
1968|Douglas Engelbart presents the mouse in public
1969|The first message is sent over the ARPANET
1970|Edgar F. Codd describes the relational database model
1971|Intel releases the 4004 microprocessor
1972|Atari releases the video game Pong
1973|The first call with a handheld cell phone is made
1975|Bill Gates and Paul Allen found Microsoft
1976|Apple is founded
1979|The spreadsheet program VisiCalc is released
1981|IBM introduces the IBM PC
1982|The Commodore 64 is released
1983|The ARPANET switches to TCP/IP
1984|Apple introduces the Macintosh
1985|Windows 1.0 is released
1989|Tim Berners-Lee proposes the World Wide Web
1991|Linus Torvalds releases the first Linux kernel
1992|The first text message (SMS) is sent
1993|The Mosaic browser is released
1995|JavaScript is introduced
1997|Deep Blue beats chess champion Garry Kasparov in a match
1998|Google is founded
2001|Wikipedia goes online
2004|Facebook starts
2005|The first YouTube video is uploaded
2007|Apple presents the first iPhone
2008|The first Android smartphone goes on sale
2009|The Bitcoin network starts
2010|Apple releases the first iPad
2012|The first Raspberry Pi goes on sale
2013|Docker is released as open source
2016|AlphaGo beats Go champion Lee Sedol
2017|The WannaCry ransomware spreads worldwide
2018|The GDPR starts to apply in the EU
2020|Apple introduces its M1 chip for Macs
2021|Windows 11 is released
2022|OpenAI releases ChatGPT
`).map(function(r){return {y:+r[0],t:r[1]};});

/* 21 Top 5 Tickets: Frage | fünf Antworten, je mit Suchwörtern: Antwort=wort/wort (mit ;). Redaktionelle Rangliste, keine Umfrage. */
D.top5=T(`
Name a reason why a PC does not start.|no power=power/plug/cable/electric/socket; broken power supply=supply/psu; defective hard disk=disk/drive/ssd/hdd; faulty memory=memory/ram; damaged operating system=operating system/windows/software/boot/update
Name something people do when a computer freezes.|restart it=restart/reboot/turn off/switch off/off and on; wait=wait/patien; press Ctrl+Alt+Delete=ctrl/task manager/alt/delete; call the help desk=call/help desk/support/colleague/technician; hit the keyboard=hit/click/angry/shout/keyboard/mouse
Name a common support ticket.|forgotten password=password/login/log in/account; printer does not print=print; no internet=internet/network/wifi/wi-fi/connection; slow computer=slow/performance; email problems=email/mail/outlook
Name an input device.|keyboard=keyboard; mouse=mouse/mice; microphone=microphone/mic/headset; touchscreen=touch; scanner=scan
Name an output device.|monitor=monitor/screen/display; printer=printer; speaker=speaker/loudspeaker; headphones=headphone/headset/earphone; projector=projector
Name something in a server room.|server=server; rack=rack/cabinet; air conditioning=air/cool/fan/climate; switch=switch/router; UPS=ups/battery/uninterruptible
Name a rule for a good password.|make it long=long/length/characters; use special characters=special/symbol/sign; use numbers=number/digit; use a different one for each account=different/unique/each/every/reuse/once; keep it secret=secret/share/tell/private
Name a sign of a phishing email.|strange sender address=sender/address/from/domain; pressure to act fast=urgent/pressure/fast/quick/time/hurry; suspicious link=link/url/click; spelling mistakes=spelling/grammar/mistake/language; request for passwords=password/data/pin/personal/login
Name a programming language.|Python=python; Java=java; JavaScript=javascript/js/typescript; C#=c#/csharp/c sharp; C++=c++/cpp/c plus
Name something people do in a video meeting.|share the screen=share/screen/present; mute the microphone=mute/unmute/microphone; turn on the camera=camera/video/webcam; write in the chat=chat/write/message/type; raise a hand=hand/question/ask
Name a soft skill for IT jobs.|communication=communicat/speak/talk/listen; teamwork=team/cooperat/collaborat; problem-solving=problem/solving/analy; patience=patien/calm; time management=time/organi/planning/punctual
Name a way to back up data.|external hard disk=external/hard disk/hdd/ssd/drive; cloud storage=cloud/online; USB stick=usb/stick/flash; NAS=nas/network/server; magnetic tape=tape
Name something that belongs in an offer.|price=price/cost/total/vat; quantity=quantity/amount/number; delivery time=delivery/time/date/deadline; description of the product=description/product/item/service/article; payment terms=payment/terms/condition/discount
Name an advantage of working from home.|no commute=commute/travel/drive/traffic/bus/train; flexible hours=flexib/hours/time; more time for family=famil/child/kids/private/life; quiet workplace=quiet/concentrat/focus/calm/noise; lower costs=cost/money/save/cheap/fuel
Name something people wish for when they buy a laptop.|long battery life=battery; low price=price/cheap/cost/money; fast processor=fast/processor/cpu/speed/performance; low weight=weight/light/small/thin; good display=display/screen/monitor
Name a tool that teams use together.|chat program=chat/teams/slack/messenger; shared calendar=calendar/appointment; ticket system=ticket/jira; video conference=video/zoom/meeting/conference; shared documents=document/cloud/drive/file/wiki/sharepoint/git
`).map(function(r){return {q:r[0],a:r[1].split(";").map(function(x){var p=x.trim().split("=");return {t:p[0],k:p[1].split("/")};})};});

/* 48 Connect Four Terms: vier Gruppen, je Name: vier Begriffe */
D.conn=`
input devices: keyboard, mouse, scanner, microphone # browsers: Firefox, Chrome, Safari, Opera # units of data: bit, byte, kilobyte, terabyte # network devices: router, switch, access point, modem
programming languages: Python, Java, Ruby, PHP # databases: MySQL, Oracle, MongoDB, MariaDB # malware: worm, virus, trojan, ransomware # image formats: JPEG, PNG, GIF, SVG
PC components: motherboard, graphics card, power supply, processor # output devices: printer, projector, speaker, monitor # operating systems: Windows, Linux, macOS, Android # mail words: inbox, attachment, recipient, subject line
Scrum roles and events: sprint, daily scrum, Scrum Master, product owner # SQL commands: SELECT, INSERT, UPDATE, DELETE # cloud models: SaaS, PaaS, IaaS, private cloud # topologies: ring, bus, star, mesh
port numbers: 22, 80, 443, 3389 # binary numbers: 0001, 0110, 1011, 1111 # years in IT history: 1969, 1984, 1995, 2007 # IPv4 addresses: 10.0.0.1, 192.168.0.1, 172.16.0.1, 127.0.0.1
verbs for "remove": delete, erase, uninstall, wipe # verbs for "repair": fix, solve, restore, patch # verbs for "buy": order, purchase, acquire, procure # verbs for "look at": check, inspect, examine, review
business documents: invoice, offer, contract, delivery note # people at work: apprentice, trainer, supervisor, colleague # places: office, warehouse, workshop, data center # payment words: discount, VAT, net price, total
Linux commands: ls, cd, grep, chmod # HTML tags: body, table, title, link # Python words: def, elif, import, print # storage: SSD, tape, DVD, USB stick
transport layer: TCP, UDP, segment, port number # network layer: IP address, routing, packet, ICMP # physical layer: cable, connector, hub, voltage # data link layer: MAC address, frame, bridge, switch
data types: integer, string, float, Boolean # control flow: if, while, for, switch # error words: bug, crash, exception, failure # testing words: unit test, test case, coverage, assertion
security goals: confidentiality, integrity, availability, authenticity # proof of identity: password, fingerprint, token, smart card # attacks: phishing, brute force, spoofing, tailgating # protection: firewall, backup, encryption, antivirus
phone phrases: hold the line, speaking, put through, call back # meeting words: agenda, minutes, chairperson, participants # job application: résumé, cover letter, interview, reference # working time: overtime, shift, break, part-time
cables and connectors: HDMI, USB-C, RJ45, DisplayPort # wireless: Bluetooth, Wi-Fi, NFC, LTE # printer supplies: toner, ink, paper, drum # Office tools: Word, Excel, PowerPoint, Outlook
opposites of "slow": fast, quick, rapid, speedy # opposites of "easy": difficult, hard, complex, tricky # opposites of "old": new, modern, recent, current # opposites of "broken": working, intact, functional, operational
`.trim().split("\n").map(function(l){return l.split("#").map(function(g){var i=g.indexOf(":");return {n:g.slice(0,i).trim(),t:g.slice(i+1).split(",").map(function(x){return x.trim();})};});});

/* 34 Forbidden Words: Begriff | fünf verbotene Wörter | Musterbeschreibung ohne diese Wörter */
D.taboo=T(`
keyboard|type, keys, letters, input, computer|You use this device with ten fingers when you write an email.
mouse|click, animal, hand, cursor, pad|This small device lies next to the keyboard. You move it across the desk.
password|secret, login, account, word, security|You enter it after your user name. Nobody else should know it.
printer|paper, ink, toner, print, page|This machine brings your document from the screen into the real world.
router|network, internet, Wi-Fi, connect, packets|This box stands in almost every home. Without it you cannot go online.
firewall|protect, network, fire, security, block|It works like a guard at the door and decides which traffic may enter.
backup|copy, data, save, lost, restore|You need it when your hard disk is broken and you want your old files again.
server|computer, client, network, service, rack|It works day and night in a cool room and answers requests from many users.
browser|internet, website, Chrome, open, page|You use this program to read news or to shop online.
download|internet, file, upload, get, save|It means bringing something from an online place to your own device.
virus|computer, sick, malware, infect, antivirus|It is a harmful program that spreads from one device to another.
email|message, send, write, inbox, letter|It arrives in seconds and has a subject line and often an attachment.
screenshot|picture, screen, photo, monitor, print|You make one when you want to show the support team exactly what you see.
cloud|internet, storage, sky, server, online|Your files are not on your own device but in a data center far away.
battery|power, charge, phone, energy, empty|A laptop needs it when there is no socket nearby.
update|new, version, software, install, old|Developers send it out to close security holes and to add features.
cable|wire, connect, plug, long, electricity|You often find many of them under a desk, all mixed up.
laptop|computer, portable, notebook, carry, screen|You can fold this device and take it with you on the train.
monitor|screen, display, see, computer, picture|You look at this device all day when you sit at your desk.
headset|ears, microphone, hear, head, sound|Call center agents wear it so that both hands are free.
webcam|video, camera, face, see, meeting|It is a small lens on top of the display. Colleagues look at you through it.
database|data, table, store, information, SQL|A shop uses it to keep all customers and orders in a clear structure.
algorithm|steps, program, solve, rule, code|It is like a recipe that a machine follows to reach a result.
bug|error, mistake, insect, code, fix|Developers hunt it because the program does not behave as planned.
loop|repeat, again, code, while, circle|This part of a program runs many times until a condition changes.
variable|value, store, name, change, program|It is like a box with a label. You can put a number or a text into it.
cookie|browser, website, eat, track, save|This small piece of text helps a shop to remember your cart.
spam|email, junk, advertising, unwanted, folder|Nobody asked for these messages, but thousands of them arrive every day.
phishing|email, fake, password, fish, steal|Criminals pretend to be your bank and ask you to click a link.
hard disk|store, data, memory, drive, magnetic|This part inside the PC keeps your files even when the power is off.
USB stick|small, store, data, plug, port|You can carry thousands of documents on it in your pocket.
motherboard|main, circuit, components, CPU, connect|It is the large green plate inside the PC. All other parts sit on it.
graphics card|GPU, games, picture, video, monitor|Gamers spend a lot of money on this part because they want smooth animations.
processor|CPU, brain, computer, chip, fast|This part does all the calculations. It gets hot and needs a fan.
help desk|support, call, problem, ticket, user|Employees contact this team when something does not work.
ticket|help desk, problem, number, support, bus|It describes an issue, has a priority, and is closed at the end.
apprentice|training, young, learn, job, company|This person goes to vocational school and works with experienced colleagues.
invoice|pay, money, bill, customer, amount|A business sends this document after it has delivered something.
deadline|time, date, finish, late, end|If you miss it, your boss or your client will not be happy.
meeting|talk, people, room, discuss, team|It has an agenda, and someone usually writes the minutes.
home office|house, work, job, remote, commute|These employees do not travel in the morning. They start in their own living room.
chatbot|talk, robot, AI, answer, question|You can write to it at midnight and it replies at once, but it is not human.
encryption|secret, key, code, read, security|It turns a clear text into something that strangers cannot understand.
switch|network, connect, ports, devices, cable|This box in the rack sends frames only to the right receiver.
IP address|number, network, device, internet, protocol|Every host needs one, a bit like a house needs a street name.
operating system|Windows, Linux, computer, software, start|It manages the hardware, and all other programs run on it.
spreadsheet|Excel, table, cells, numbers, calculate|You use it for a budget, with rows, columns, and formulas.
touchscreen|finger, display, phone, press, tablet|You can use the device without a mouse because it reacts to your skin.
search engine|Google, find, internet, web, look for|You type in some keywords and get a long list of results.
open source|free, code, public, Linux, license|Everyone may read how this software was written and may improve it.
`);

/* 36 Pixel Reveal nutzt eigene Zeichnungen in qs-guess.js */

/* 37 20 Questions: Frage | alle Bauteile, für die die Antwort "yes" ist (mit ;) */
D.tq={i:["keyboard","mouse","microphone","webcam","scanner","monitor","printer","projector","speaker","hard disk drive","solid-state drive","USB stick","RAM module","processor","graphics card","power supply unit","CPU fan","router","switch","UPS","smartphone","operating system"],
q:T(`
Is it hardware?|keyboard; mouse; microphone; webcam; scanner; monitor; printer; projector; speaker; hard disk drive; solid-state drive; USB stick; RAM module; processor; graphics card; power supply unit; CPU fan; router; switch; UPS; smartphone
Is it normally inside the PC case?|hard disk drive; solid-state drive; RAM module; processor; graphics card; power supply unit; CPU fan
Is its main job to store data?|hard disk drive; solid-state drive; USB stick; RAM module
Does it lose its data without power?|RAM module
Does it use spinning magnetic disks?|hard disk drive
Is it mainly an input device?|keyboard; mouse; microphone; webcam; scanner
Is it mainly an output device?|monitor; printer; projector; speaker
Does it have many keys with letters?|keyboard
Does it move the pointer on the screen?|mouse
Does its main job have to do with sound?|microphone; speaker
Does its main job have to do with pictures?|webcam; scanner; monitor; projector; graphics card
Does it work with sheets of paper?|scanner; printer
Is it used in networks to connect other devices?|router; switch
Does it connect different networks, for example to the internet?|router
Does it contain a battery?|UPS; smartphone
Does it have something to do with electricity supply?|power supply unit; UPS
Is it made to cool something?|CPU fan
Can people make phone calls with it on the street?|smartphone
Do people carry it in a pocket to take files with them?|USB stick; smartphone
Does it execute the instructions of programs?|processor; smartphone
Does it show a large picture on a wall?|projector
Does it film the user?|webcam
`).map(function(r){return {q:r[0],y:r[1].split(";").map(function(x){return x.trim();})};})};

/* 45 Help Desk Live: Anrufe; je Schritt: Kunde sagt | beste Antwort | mittlere | schlechte | Warum */
D.help=[
{t:"No internet in the office",c:"Mr. Bauer, accounting",s:T(`
Hello? My internet is gone and I need to send an invoice!|Good morning, this is the IT help desk. I'm sorry to hear that. May I have your name, please?|Name and department?|Again? What did you do this time?|Greet the caller, show understanding, and ask politely.
My name is Bauer. Nothing works. No email, no websites.|Thank you, Mr. Bauer. Do your colleagues have the same problem?|Everything is broken? That's not possible.|Then write a letter.|First find out how many people are affected.
No, my colleague is online. It's only my PC.|Could you please check if the network cable is plugged in at the back of the PC?|Check your cable.|Then buy a new PC.|A polite question with "could you please" sounds professional.
Oh! The cable is out. I plugged it in and it works again.|Great, I'm glad it works again. Is there anything else I can help you with?|Good. Bye.|I knew it was your fault.|End the call in a friendly way and offer more help.
`)},
{t:"The locked account",c:"Ms. Lang, sales",s:T(`
Hi, I can't log in. It says my account is locked.|I can help you with that. Could you tell me your user name, please?|User name?|Tell me your password, then I'll look.|Never ask for a password. The user name is enough.
It's "lang.s". I typed the wrong password too many times.|No problem, that happens. I need to verify your identity first. May I call you back at your office number?|That happens often. I'll unlock it now without a check.|How can anyone forget a password?|Always verify who is calling before you unlock an account.
Sure, please call me back. ... Hello again!|Thank you. I have unlocked your account. You will get a temporary password that you have to change.|It's unlocked. Try it.|Your new password is 12345. Keep it forever.|Explain the next step and use a temporary password.
It works. How can I avoid this in the future?|I recommend a password manager. I can send you a short guide by email.|Just remember it better.|You can write it on a note on your monitor.|Give helpful, safe advice.
`)},
{t:"The printer on the second floor",c:"Mr. Okafor, marketing",s:T(`
The printer on the second floor doesn't print. I have a meeting in ten minutes!|I understand that this is urgent. Is there an error message on the display?|What does it say?|Ten minutes is your problem.|Show that you take the time pressure seriously.
It says "paper jam in tray 2".|Please open tray 2 carefully and pull out the paper slowly. I'll stay on the line.|Pull the paper out.|Hit the printer on the side.|Give one clear instruction at a time.
I removed the paper, but it still doesn't print.|Thank you for trying. In the meantime, I can send your document to the printer on the first floor.|Then turn it off and on.|Then there is nothing we can do.|Offer a workaround when time is short.
Perfect, that saves my meeting! And the broken printer?|I'll open a ticket, and a technician will look at it this afternoon.|Someone will come sometime.|Please repair it yourself.|Say who will do what, and when.
`)},
{t:"A strange email",c:"Ms. Yilmaz, reception",s:T(`
I got an email from our bank. I should click on a link and confirm my password.|Thank you for calling before you clicked. Please don't open the link. Who is the sender?|Don't click it.|Click it and tell me what happens.|Praise the careful behavior and stop the risk first.
The address is service@bank-security-check.example. Strange, right?|Yes, that looks like phishing. Could you forward the email to our security team as an attachment?|Yes. Delete it.|No, banks often do that.|The security team needs the original email.
Done. But I think I opened the attachment yesterday ...|Thank you for telling me. Please disconnect the PC from the network now and don't turn it off.|Oh no. Why did you do that?|Then it's too late anyway.|Stay calm. Disconnecting stops the malware from spreading.
OK, it's disconnected. What happens now?|A colleague will come to your desk in a few minutes and check the PC. You did the right thing.|Now you have to wait.|Now you will get into trouble.|Explain the next step and reassure the user.
`)},
{t:"The slow laptop",c:"Mr. Novak, home office",s:T(`
My laptop is so slow today. I can't work like this.|I'm sorry about that. Since when has it been slow?|Slow? How slow?|Maybe you are slow.|Ask an open question about the time.
Since this morning. Yesterday everything was fine.|Thank you. Have you installed anything new or seen an update message?|You installed something, right?|Mornings are always slow.|Find out what has changed.
Yes, it said an update is ready, but I clicked "later".|Then please save your work and restart the laptop so that the update can finish.|Restart it.|Never install updates. They are dangerous.|Tell the user to save the work before a restart.
It took ten minutes, but now it's fast again. Thanks!|You're welcome. If it gets slow again, please call us and mention ticket number 4711.|OK.|Next time, call someone else.|Give a ticket number for later questions.
`)},
{t:"The new colleague",c:"Ms. Schmidt, human resources",s:T(`
We have a new colleague on Monday. She needs a workplace.|Congratulations! What will her role be, and which programs will she need?|On Monday? That's too soon.|We have no computers.|Ask about the requirements first.
She will work in design. She needs image software and a large screen.|Thank you. I'll prepare a powerful laptop, a 27-inch monitor, and the software licenses.|I'll see what is left in the storeroom.|A tablet must be enough.|Repeat the requirements in concrete words.
Can she also open all folders of the company?|She will get access to the folders she needs for her work. Could her manager send us a list, please?|Maybe. I'm not sure.|Yes, everyone gets admin rights.|Users should only get the rights they need.
Good. When will everything be ready?|The workplace will be ready by Friday at noon. I'll send you a confirmation by email.|Soon.|When it's ready, it's ready.|Give a clear date and confirm it in writing.
`)},
{t:"The angry customer",c:"Mr. Hart, customer",s:T(`
This is the third time I'm calling! Your software deleted my report!|I'm very sorry, Mr. Hart. I can understand that you're upset. I'll take care of it personally.|Please calm down.|Then you clicked the wrong button.|Apologize and show understanding. "Calm down" makes people angrier.
I need this report for tomorrow. What are you going to do?|First, I'll check the last automatic backup. When did you last see the report?|I don't know yet.|Write it again, that's faster.|Name a concrete first step.
Yesterday at about four o'clock.|Good news: there is a backup from 5 p.m. yesterday. Shall I restore it now?|There could be a backup.|Four o'clock is too long ago.|Ask before you change files.
Yes, please! ... It's back! Thank you.|I'm glad to hear that. I'll also report the error to our developers so that it doesn't happen again.|Fine. Don't call again.|See? It wasn't so bad.|Show that the cause will be fixed, too.
`)},
{t:"A call from \"the boss\"",c:"unknown caller",s:T(`
This is the CEO. I need the admin password right now. It's an emergency!|I'd like to help. For security reasons, I have to verify your identity first.|Are you really the CEO?|Of course, sir. It's "admin123".|This could be social engineering. Verify first, even under pressure.
I have no time for this! Do you know who I am?|I understand it's urgent. I'll call you back at the number in our company directory.|I'm sorry, I'm new here.|OK, OK, I'll send it by text message.|A callback to a known number is a safe check.
No! I'm traveling. Send it to my private email.|I'm afraid I can't do that. We never share passwords by phone or email.|I'll ask a colleague for the password.|Which address, please?|Say no politely and give the reason.
(The caller hangs up.)|I'll write a report for the security team and warn my colleagues.|I'll forget about it.|I'll change nothing and tell nobody.|Reports help to protect the whole company.
`)}
];

/* 44 Code Impostor: Sprache | Aufgabe | Zeilen (mit ¦), die falsche beginnt mit * | Erklärung */
D.code=T(`
Python|Print the numbers 1 to 3|for i in range(1, 4):¦*  console.log(i)¦print("Done")|console.log belongs to JavaScript. Python uses print().
Python|Add up a list|prices = [10, 20, 30]¦total = 0¦for p in prices:¦*  total == total + p¦print(total)|== compares two values. The program needs = or +=.
Python|Greet a user|name = input("Name: ")¦*if name = "admin":¦  print("Welcome, admin")¦else:¦  print("Hello, " + name)|A comparison needs ==.
Python|Define a function|*function add(a, b):¦  return a + b¦print(add(2, 3))|Python uses the word def.
Python|Open the last item of a list|items = ["mouse", "cable", "hub"]¦*print(items[3])¦print(len(items))|The index starts at 0, so the last index is 2.
SQL|Show customers from Berlin|SELECT name, city¦FROM customers¦*IF city = 'Berlin'¦ORDER BY name;|SQL filters rows with WHERE.
SQL|Add a new product|INSERT INTO products (name, price)¦*SET ROW ('Mouse', 19.90);|The values are given with VALUES.
SQL|Count the orders of each customer|SELECT customer_id, COUNT(*)¦FROM orders¦*ORDER WITH customer_id;|Groups are built with GROUP BY.
SQL|Change one price|UPDATE products¦SET price = 24.90¦*FROM id = 7;|The row is selected with WHERE.
HTML|A simple page|<!DOCTYPE html>¦<html lang="en">¦<body>¦<h1>Welcome</h1>¦*<print>Hello</print>¦</body>¦</html>|There is no print tag in HTML. A paragraph is written with <p>.
HTML|A list of devices|<ul>¦<li>Router</li>¦*<item>Switch</item>¦<li>Server</li>¦</ul>|List items use the tag <li>.
HTML|A link to another page|<p>Read more:¦*<a src="info.html">Info</a>¦</p>|A link uses href. The attribute src is for images and scripts.
CSS|Style a button|.button {¦  background-color: blue;¦*  text-color: white;¦  padding: 10px;¦}|The property for text is called color.
CSS|Center a heading|h1 {¦  font-size: 32px;¦*  align: middle;¦  margin: 0;¦}|Text is centered with text-align: center.
JavaScript|Show a message|const user = "Mia";¦if (user === "Mia") {¦*  print("Hello Mia");¦}|In JavaScript, use console.log() or alert(). In a browser, print() opens the print dialog.
JavaScript|Loop through an array|const list = ["a", "b"];¦*for item in list:¦  console.log(item);|This is Python style. JavaScript uses for (const item of list).
Bash|Create a folder and go into it|mkdir project¦cd project¦*dir --create notes.txt¦ls|An empty file is created with touch notes.txt.
Bash|Find errors in a log file|cd /var/log¦*find "error" syslog¦tail -n 20 syslog|Text in a file is searched with grep. find looks for files.
Bash|Copy and delete a file|cp report.txt backup.txt¦*erase report.txt¦ls -l|Linux deletes files with rm.
PowerShell|Show running services|*ls services --running¦Get-Service¦Get-Process|PowerShell commands follow the pattern Verb-Noun, for example Get-Service.
Network settings|A client in 192.168.1.0/24|IP address: 192.168.1.25¦Subnet mask: 255.255.255.0¦*Gateway: 10.0.0.1¦DNS server: 192.168.1.10|The gateway must be in the same network as the client.
Network settings|Web server ports|allow TCP 80 (HTTP)¦allow TCP 443 (HTTPS)¦*allow TCP 25 (HTTPS)¦allow TCP 22 (SSH)|Port 25 is used by SMTP, not by HTTPS.
Java|Print a sum|int a = 5;¦int b = 7;¦*echo a + b;|Java prints with System.out.println(). echo is used in PHP and shells.
JSON|Data about a device|{¦  "name": "Printer 1",¦*  floor = 2,¦  "active": true¦}|JSON needs quotation marks and a colon: "floor": 2.
`).map(function(r){return {l:r[0],q:r[1],c:r[2].split("¦").map(function(x){return x.charAt(0)==="*"?x.slice(1):x;}),a:r[2].split("¦").findIndex(function(x){return x.charAt(0)==="*";}),e:r[3]};});

/* 42 Phish or Real?: Absender | Betreff | Text | 1 = Phishing | richtiger Hinweis | zwei falsche Hinweise (mit ;). Alle Firmen und Adressen sind erfunden. */
D.phish=T(`
support@northwind-l0gin.example|Your mailbox is full|Dear user, your mailbox will be deleted today. Click here and enter your password to keep it.|1|The address uses a zero instead of the letter o, and the text makes pressure.|The email is too short.;Mailboxes cannot be full.
it-helpdesk@brightbyte.example (your company)|Maintenance on Saturday|Dear colleagues, the file server will be offline on Saturday from 8 to 10 a.m. You don't need to do anything.|0|It comes from the company address and asks for nothing.|It mentions a time.;It is polite.
ceo.brightbyte@freemail.example|Urgent and confidential|Hi, I'm in a meeting. Please buy five gift cards and send me the codes. Don't tell anyone.|1|A boss would not use a private address, ask for gift cards, and demand secrecy.|A CEO never writes emails.;Meetings are always announced.
orders@paperclip-shop.example|Your order 20816|Thank you for your order of 10 packs of paper. The delivery will arrive on Tuesday. The invoice is in your customer account.|0|The order is known, and there is no link or pressure.|Paper is a normal product.;The number has five digits.
security@bank-of-example.verify-now.example|Suspicious login|We blocked your card. Confirm your PIN within 30 minutes or you will lose your money.|1|A bank never asks for a PIN by email, and the time limit makes pressure.|Banks do not send emails.;30 minutes is a long time.
hr@brightbyte.example (your company)|Vacation requests|Please enter your vacation dates in the HR portal by the end of the month. You know the portal from the intranet.|0|It is a normal request, and the reader opens the portal in the usual way.|HR always writes on Mondays.;It has no signature.
delivery@parcel-express.example.track-id.example|Package problem|Your package could not be delivered. Pay 1.99 euros here to get it.|1|The real domain is track-id.example, and a small fee is a typical trick.|The package is too small.;Deliveries are always free.
newsletter@techweekly.example|Issue 48: Trends in cloud computing|Hello, here is your weekly newsletter. You can unsubscribe at any time at the end of this email.|0|The reader subscribed to it, and it asks for no data.|Cloud computing is a safe topic.;Newsletters are never dangerous.
invoice@office-supply.example|Invoice attached|Hello, please find your invoice attached: invoice.pdf.exe|1|The attachment is a program (.exe) that pretends to be a PDF.|Invoices are never sent by email.;The email says hello.
trainer@itschool.example (your school)|Material for tomorrow|Hi everyone, tomorrow we will talk about subnetting. Please bring your notes from last week.|0|The sender is known, and the content fits the course.|Trainers may not write emails.;Subnetting is an important topic.
no-reply@socialnet-support.example|Someone has reported your photo|Your account will be closed in 24 hours. Log in with this link to appeal.|1|Fear and a short deadline should make people click the login link.|Photos are always private.;Support teams never work at night.
facility@brightbyte.example (your company)|Fire drill on Wednesday|There will be a fire drill on Wednesday at 10 a.m. Please leave the building by the stairs.|0|It is plain information from an internal address without a link.|Fire drills are secret.;The stairs are safe.
winner@lucky-lottery.example|You won 500,000 euros!|Congratulations! Send us a copy of your ID card and a fee of 50 euros to receive your prize.|1|Nobody wins a lottery without a ticket, and real prizes cost no fee.|The amount is too small.;Congratulations are unusual.
ticket@brightbyte.example (your company)|Ticket 4711 closed|Your request "new mouse" has been completed. If the problem is not solved, please reply to this email.|0|The ticket matches a real request, and no password is needed.|Ticket numbers are always real.;A mouse is cheap.
teams-admin@brightbyte-meeting.example|You missed 3 messages|Sign in with your company password to read your messages: http://bit.example/x7Qa|1|The domain is not the company domain, and the short link hides the target.|Three messages are too many.;Nobody reads messages.
accounting@longtime-supplier.example|New bank details|From today, please pay all invoices to our new account abroad. Do not call us, we are very busy.|1|Changed bank details must be checked by phone, and the sender tries to prevent this.|Suppliers never change banks.;Being busy is unfriendly.
`);

/* 49 Pitch or Pass: Produkt | drei Redemittel (mit ;) */
D.pitch=T(`
a coffee cup that warns before the coffee gets cold|Imagine ...; The main advantage is ...; You will never ... again
an app that finds lost cables in the office|Do you know the problem ...?; It helps you to ...; That is why ...
a keyboard for people who always spill their drinks|It is made for ...; Compared to ...; In short, ...
a chair that reminds people to stand up|Studies or no studies, ...; It is easy to ...; I recommend ...
a printer that says "sorry" after a paper jam|What makes it special is ...; Thanks to ...; Your customers will ...
a password manager for families|In my opinion, ...; It protects ...; It is worth ...
a robot that answers boring emails|Imagine ...; It saves ...; As a result, ...
a backpack that charges a laptop|The best thing about it is ...; You can ... wherever ...; For example, ...
smart glasses that show subtitles for meetings|It allows you to ...; This is useful for ...; Let me give you an example: ...
an alarm clock that only stops after a riddle|Do you know the feeling when ...?; It makes sure that ...; Try it and ...
a used laptop with a new battery|It is not only ..., but also ...; You save ...; It is good for ...
a training course about phishing|Every company needs ...; After the course, ...; It reduces ...
a cloud backup for small companies|What happens if ...?; Your data is ...; You only pay for ...
a standing desk for the whole team|It improves ...; In the long term, ...; I suggest that ...
a help desk that is open at night|Many customers ...; This means that ...; It gives you ...
a ticket system with a friendly chatbot|Users can ...; Instead of ..., they ...; It is available ...
an energy-saving server|It uses less ...; This is good for ... and for ...; Over five years, ...
a paperless office|Think about ...; It takes only ...; The first step is ...
an electric scooter for the warehouse|It is faster than ...; Employees can ...; It is safe because ...
headphones that block loud colleagues|Have you ever ...?; With these headphones, ...; You can finally ...
a second monitor for every workplace|It makes it easier to ...; People who ... need ...; It costs only ...
an English lunch break once a week|It is a chance to ...; Nobody has to ...; We all benefit from ...
`);
})();
