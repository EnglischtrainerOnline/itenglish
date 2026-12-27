/* Stapelspeicher: extra words beside the Lernfeld files (one line per word, fields separated by |).
   To add a word, add a line. Last field = Lernfelder where the word comes first; the others follow. */
const STAPEL={
/* acronym | right expansion | three wrong expansions | German | short explanation | Lernfelder */
abk:`
RAM|random access memory|read-only access memory|read and memorize|remote access module|Arbeitsspeicher|RAM is the fast working memory of a computer. It loses its data when the power is off.|LF2
CPU|central processing unit|computer programming unit|central program utility|core processing user|Hauptprozessor|The CPU is the main chip that carries out the instructions of programs.|LF2
GPU|graphics processing unit|general power unit|graphics program utility|global performance unit|Grafikprozessor|The GPU is a chip that calculates images, videos and many tasks at the same time.|LF2
SSD|solid-state drive|super-speed disk|secure storage directory|system start drive|Halbleiterlaufwerk|An SSD stores data on memory chips and has no moving parts.|LF2
HDD|hard disk drive|high data density|hardware driver disk|home directory drive|Festplatte|An HDD stores data on magnetic disks that spin.|LF2
USB|Universal Serial Bus|United System Bus|Universal Storage Backup|User Serial Base|universeller serieller Bus|USB is a standard for connecting devices such as keyboards and printers.|LF2
UEFI|Unified Extensible Firmware Interface|Universal External File Interface|Unified Extended File Index|User Enabled Firmware Installer|moderne Firmware-Schnittstelle|UEFI is the firmware that starts the hardware and then loads the operating system.|LF2,LF10b
UPS|uninterruptible power supply|universal power socket system|unlimited power supply system|user power switch|unterbrechungsfreie Stromversorgung|A UPS is a device with a battery that keeps servers running for a short time when the power fails.|LF2,LF9
LAN|local area network|large area network|linked access node|logical address name|lokales Netzwerk|A LAN connects devices in a small area such as an office or a home.|LF3
WAN|wide area network|wireless access node|web application network|wired area number|Weitverkehrsnetz|A WAN connects networks over long distances, for example between cities.|LF3,LF9
IP|Internet Protocol|Internal Port|Internet Provider|Interface Process|Internetprotokoll|IP gives data packets an address and sends them to the right network.|LF3
TCP|Transmission Control Protocol|Transfer Connection Port|Technical Control Program|Transport Communication Protocol|Übertragungssteuerungsprotokoll|TCP makes sure that all data packets arrive complete and in the right order.|LF3
UDP|User Datagram Protocol|Universal Data Port|Upload Download Protocol|Unified Delivery Process|verbindungsloses Transportprotokoll|UDP sends data fast but does not check if it arrives.|LF3
DNS|Domain Name System|Data Network Service|Digital Number Server|Domain Navigation Standard|Namensauflösung im Netzwerk|DNS translates domain names into IP addresses.|LF3,LF9
DHCP|Dynamic Host Configuration Protocol|Direct Hardware Connection Protocol|Digital Hardware Control Program|Domain Host Copy Protocol|automatische Vergabe von IP-Adressen|DHCP gives IP addresses to devices automatically.|LF3,LF9
NAT|Network Address Translation|Network Access Transformation|New Address Table|Node Authentication Token|Übersetzung von Netzwerkadressen|NAT lets many devices in a private network share one public IP address.|LF3,LF9
SSID|service set identifier|secure system ID|shared signal identifier|server socket identity|Name eines WLANs|The SSID is the name of a wireless network.|LF3
PoE|Power over Ethernet|Port on Ethernet|Protocol over Ethernet|Performance of Equipment|Stromversorgung über das Netzwerkkabel|PoE sends data and electrical power through the same network cable.|LF3
VLAN|virtual local area network|very large area network|verified LAN access node|variable logical address number|virtuelles lokales Netzwerk|A VLAN divides one physical network into separate logical networks.|LF3,LF9
VPN|virtual private network|verified password network|visible public network|virtual port number|virtuelles privates Netzwerk|A VPN creates an encrypted connection through a public network.|LF4,LF9,LF11b
MFA|multi-factor authentication|main firewall administration|managed file archive|multiple file agreement|Mehr-Faktor-Authentifizierung|MFA asks for two or more proofs of identity, for example a password and a code.|LF4,LF11b
GDPR|General Data Protection Regulation|Global Data Privacy Rules|German Data Processing Rights|General Digital Policy Requirements|Datenschutz-Grundverordnung (DSGVO)|The GDPR is the EU law that protects personal data.|LF4,BM
TLS|Transport Layer Security|Trusted Login System|Total Link Safety|Transfer Level Synchronization|Verschlüsselung auf Transportebene|TLS encrypts data on its way between a client and a server.|LF4,LF8,LF11b
AES|Advanced Encryption Standard|Automatic Encoding System|Access Entry Security|Applied Encryption Service|symmetrisches Verschlüsselungsverfahren|AES is a widely used standard that encrypts data with one shared key.|LF4
DDoS|distributed denial of service|direct domain operating software|digital data on servers|double defense of systems|verteilter Überlastungsangriff|In a DDoS attack, many computers send so many requests that a service stops working.|LF4,LF11b
IDS|intrusion detection system|internet data security|internal data security service|identity directory server|System zur Erkennung von Angriffen|An IDS watches network traffic and reports possible attacks.|LF4,LF11b
CIA|confidentiality, integrity, availability|control, identity, access|coding, internet, applications|communication, information, administration|Vertraulichkeit, Integrität, Verfügbarkeit|In information security, CIA stands for the three main protection goals.|LF4
PKI|public key infrastructure|private key identifier|password key index|protected kernel interface|Infrastruktur für digitale Zertifikate|A PKI creates and manages digital certificates and their keys.|LF4,LF11b
SQL|Structured Query Language|Standard Question Logic|System Quality Level|Simple Question Listing|Datenbank-Abfragesprache|SQL is a language for reading and changing data in relational databases.|LF5
DBMS|database management system|data backup main server|digital business management software|database memory storage|Datenbankmanagementsystem|A DBMS is software that stores, manages and protects data in databases.|LF5
ERD|entity-relationship diagram|error report document|external resource directory list|entry record data|Entity-Relationship-Diagramm|An ERD shows the tables of a database and how they are connected.|LF5
CRUD|create, read, update, delete|copy, run, undo, debug|connect, route, upload, download|check, repair, upgrade, deploy|Anlegen, Lesen, Ändern, Löschen|CRUD names the four basic operations on stored data.|LF5,LF8
IDE|integrated development environment|internal data editor|interactive design and editing tool|internet debugging extension|integrierte Entwicklungsumgebung|An IDE combines a code editor, a debugger and other tools for developers.|LF5,LF11a
OOP|object-oriented programming|open operating platform|ordered output process|online operation protocol|objektorientierte Programmierung|In OOP, programs are built from objects that combine data and methods.|LF5,LF11a
SLA|service level agreement|system login account|software license application|support list archive|Dienstgütevereinbarung|An SLA defines the quality of a service, for example the maximum response time.|LF6
CMDB|configuration management database|customer message data base|central management of backup data|change monitoring dashboard|Konfigurationsmanagement-Datenbank|A CMDB lists all IT components of a company and how they are connected.|LF6
ITSM|IT service management|internet traffic system monitor|internal ticket sorting method|IT security meeting|IT-Servicemanagement|ITSM covers all activities for planning, delivering and improving IT services.|LF6
FAQ|frequently asked questions|fast answer queue|free access quota|frequently answered questions|häufig gestellte Fragen|An FAQ page answers questions that many users ask.|LF6
RMA|return merchandise authorization|remote maintenance access|repair and maintenance agreement|regular monthly audit|Rücksendegenehmigung|A customer needs an RMA number before sending a defective product back.|LF6,LF2
IoT|Internet of Things|Input of Technology|Integration of Tools|Index of Terminals|Internet der Dinge|IoT describes everyday objects and machines that are connected to the internet.|LF7
PLC|programmable logic controller|power line connector|programmable link connection|primary logic circuit|speicherprogrammierbare Steuerung (SPS)|A PLC is a small, strong computer that controls machines in a factory.|LF7
HMI|human-machine interface|high memory index|hardware monitoring input|home media installation|Mensch-Maschine-Schnittstelle|An HMI is a screen or panel that lets people control a machine.|LF7
CPS|cyber-physical system|central power supply|computer protection software|control and processing sensor|cyber-physisches System|A CPS connects software with physical parts such as sensors and motors.|LF7
API|application programming interface|automatic program installation|advanced protocol index|access point identifier|Programmierschnittstelle|An API lets two programs exchange data and use each other's functions.|LF8,LF10a
JSON|JavaScript Object Notation|Java System Output Network|Joint Structured Object Notation|JavaScript Online Node|textbasiertes Datenformat|JSON is a simple text format for exchanging data between systems.|LF8,LF10a
XML|Extensible Markup Language|Extra Memory Layer|Extended Machine Logic|External Media Link|erweiterbare Auszeichnungssprache|XML stores data in a text file with self-made tags.|LF8
CSV|comma-separated values|computer system version|central storage volume|coded sheet viewer|durch Kommas getrennte Werte|CSV is a simple file format for tables. Each line is one row.|LF8,LF5
ETL|extract, transform, load|enter, test, log|encrypt, transfer, lock|edit, translate, link|Extrahieren, Umwandeln, Laden|ETL is a process that collects data, changes its format and stores it in a new system.|LF8
SSH|Secure Shell|System Security Host|Simple Server Hub|Safe Software Handler|verschlüsselter Fernzugriff|SSH is a protocol for controlling a remote computer through an encrypted connection.|LF9,LF10b
RAID|redundant array of independent disks|rapid access to internal data disks|remote archive in directories|reliable automatic image download|Verbund mehrerer Festplatten|RAID combines several disks for more speed or better protection against disk failure.|LF9,LF10b
NAS|network-attached storage|new archive server|network access server|node address system|Netzwerkspeicher|A NAS is a storage device that many users can reach over the network.|LF9,LF10b
SAN|storage area network|secure access node|server archive number|system administration network|Speichernetzwerk|A SAN is a fast network that connects servers with shared storage.|LF9,LF10b
VM|virtual machine|verified member|video memory|volume manager|virtuelle Maschine|A VM is a computer made of software. It runs on a real computer.|LF9,LF10b
SaaS|software as a service|storage and archive system|security as a standard|server access and support|Software als Dienstleistung|With SaaS, users open a program in the browser and the provider runs it.|LF9
IaaS|infrastructure as a service|internet access and storage|installation and administration service|information about all systems|Infrastruktur als Dienstleistung|With IaaS, companies rent servers, storage and networks from a cloud provider.|LF9
LDAP|Lightweight Directory Access Protocol|Local Data Archive Program|Lightweight Domain Address Protocol|Login Device Account Policy|Protokoll für Verzeichnisdienste|LDAP is a protocol for searching and changing data in a directory service.|LF10b,LF9
HTML|Hypertext Markup Language|High Transfer Media Link|Home Tool Management Layer|Hypertext Management Language|Auszeichnungssprache für Webseiten|HTML describes the structure of a web page.|LF10a
CSS|Cascading Style Sheets|Computer Screen Settings|Creative Style System|Coded Style Source|Gestaltungssprache für Webseiten|CSS controls colors, fonts and layout of a web page.|LF10a
UX|user experience|user extension|unified exchange|universal export|Nutzererlebnis|UX describes how people feel when they use a product.|LF10a
GUI|graphical user interface|general user identification|global user index|guided utility input|grafische Benutzeroberfläche|A GUI lets people use a program with windows, icons and buttons.|LF10a
CI|continuous integration|code inspection|continuous installation|customer interface|fortlaufende Integration|With CI, developers often merge their code and automatic tests check it.|LF11a
UML|Unified Modeling Language|User Management List|Universal Machine Language|Updated Module Library|vereinheitlichte Modellierungssprache|UML is a standard set of diagrams for planning software.|LF11a
MVP|minimum viable product|most valuable program|most valuable product|multiple vendor project|kleinste nutzbare Produktversion|An MVP is a first simple version of a product that users can already test.|LF12a,LF12b
WBS|work breakdown structure|weekly business summary|work-based schedule|workflow backup system|Projektstrukturplan|A WBS divides a project into smaller tasks.|LF12a,LF12b
KPI|key performance indicator|key process identifier|knowledge plan index|key production information|Leistungskennzahl|A KPI is a number that shows how well a company or a team reaches its goals.|LF1,BM
CRM|customer relationship management|central resource monitor|company resource management|cost report management|Kundenbeziehungsmanagement|CRM software stores all contacts and communication with customers.|LF1,BM,LF6
ERP|enterprise resource planning|electronic report program|employee record process|enterprise reporting process|Unternehmensressourcenplanung|ERP software connects departments such as purchasing, storage and accounting.|LF1,BM,ZQ
ROI|return on investment|rate of inflation|report on investment|risk of insolvency|Kapitalrendite|ROI compares the profit of a project with the money that was spent on it.|LF1,BM,LF12a,LF12b`,

/* phrase with ___ | right verb | three wrong verbs | German phrase | example sentence ({} = the verb form used there) | Lernfelder */
verb:`
___ a network adapter|configure|contain|compile|download|einen Netzwerkadapter konfigurieren|The technician must {} a network adapter before the PC can go online.|LF3
___ a security update|install|insist|invite|invent|ein Sicherheitsupdate installieren|Please {} a security update as soon as it is available.|LF4,LF2
___ connection problems|troubleshoot|overload|outsource|broadcast|Verbindungsprobleme beheben|The support team can {} connection problems by phone.|LF3,LF6
___ regular backups|perform|prevent|inform|pretend|regelmäßige Datensicherungen durchführen|All companies should {} regular backups.|LF4,LF9
___ lost data|restore|store|ignore|delete|verlorene Daten wiederherstellen|With a good backup, we can {} lost data quickly.|LF4,LF10b
___ sensitive data|encrypt|print|publish|expose|vertrauliche Daten verschlüsseln|We must {} sensitive data before we send it.|LF4
___ a strong password|create|crash|crack|cancel|ein sicheres Passwort erstellen|All users have to {} a strong password.|LF4
___ the computer|restart|resell|resize|replace|den Computer neu starten|First, {} the computer and try again.|LF6,LF2
___ the network cable|plug in|log in|fill in|zoom in|das Netzwerkkabel einstecken|Can you {} the network cable, please?|LF3,LF2
___ to the server|log in|turn on|look up|break down|sich am Server anmelden|Only administrators can {} to the server.|LF9,LF10b
___ your files|back up|break up|give up|sign up|die eigenen Dateien sichern|Always {} your files before an update.|LF4,LF2
___ a new workstation|set up|give up|pick up|look up|einen neuen Arbeitsplatzrechner einrichten|Today we {} a new workstation for the sales team.|LF2
___ the server|shut down|write down|slow down|scroll down|den Server herunterfahren|We {} the server on Sunday for maintenance.|LF9,LF10b
___ old hardware|dispose of|depend on|consist of|log on|alte Hardware entsorgen|Companies must {} old hardware correctly.|LF2
___ two devices|connect|correct|collect|convince|zwei Geräte verbinden|A switch can {} two devices or many more.|LF3
___ an IP address|assign|resign|design|sign|eine IP-Adresse zuweisen|The DHCP server will {} an IP address automatically.|LF3,LF9
___ data packets|forward|format|forget|force|Datenpakete weiterleiten|Routers {} data packets to other networks.|LF3
___ suspicious traffic|block|bake|brief|borrow|verdächtigen Datenverkehr blockieren|A firewall can {} suspicious traffic.|LF4,LF11b
___ a security gap|close|clone|compress|copy|eine Sicherheitslücke schließen|This patch will {} a security gap in the browser.|LF4,LF11b
___ access rights|grant|greet|guess|gather|Zugriffsrechte gewähren|The administrator can {} access rights to new employees.|LF4,LF10b
___ a user account|lock|leak|link|launch|ein Benutzerkonto sperren|After five wrong passwords, the system will {} a user account.|LF4,LF10b
___ a database|query|quit|quote|question|eine Datenbank abfragen|We use SQL to {} a database.|LF5
___ a new record|insert|install|insult|inspire|einen neuen Datensatz einfügen|This command will {} a new record into the table.|LF5
___ search results|sort|sell|solve|send|Suchergebnisse sortieren|You can {} search results by date or by name.|LF5
___ a variable|declare|decline|decorate|decrypt|eine Variable deklarieren|In Java, programmers {} a variable before they use it.|LF5,LF11a
___ a bug|fix|mix|fax|tax|einen Programmfehler beheben|The developer needs two hours to {} a bug.|LF5,LF11a
___ source code|compile|complain|compete|compare|Quellcode kompilieren|This program can {} source code into machine code.|LF5,LF11a
___ a function|call|cool|call off|cancel|eine Funktion aufrufen|You {} a function by its name.|LF5,LF11a
___ a support ticket|open|obey|owe|order|ein Support-Ticket eröffnen|Please {} a support ticket if the problem comes back.|LF6
___ a difficult case|escalate|estimate|eliminate|evacuate|einen schwierigen Fall eskalieren|First-level support can {} a difficult case to the experts.|LF6
___ the customer|inform|invoice|insult|install|den Kunden informieren|Please {} the customer about the next steps.|LF6,BM
___ the error message|describe|subscribe|design|delay|die Fehlermeldung beschreiben|Can you {} the error message, please?|LF6
___ the temperature|measure|manage|mention|migrate|die Temperatur messen|This sensor can {} the temperature in the server room.|LF7
___ a machine|control|consult|confirm|convert|eine Maschine steuern|A small computer can {} a machine in the factory.|LF7
___ sensor data|collect|connect|correct|collapse|Sensordaten erfassen|IoT devices {} sensor data day and night.|LF7,LF8
___ data into another format|convert|convince|contact|contain|Daten in ein anderes Format umwandeln|The script can {} data into another format.|LF8
___ data between systems|exchange|expect|explain|expire|Daten zwischen Systemen austauschen|APIs {} data between systems.|LF8
___ user input|validate|violate|vacate|vary|Benutzereingaben prüfen|Web forms should always {} user input.|LF8,LF10a
___ a service|provide|prevent|prove|protest|einen Dienst bereitstellen|A web server can {} a service for many users.|LF9
___ system performance|monitor|mention|motivate|mount|die Systemleistung überwachen|These tools {} system performance all the time.|LF9,LF10b
___ virtual machines|host|hire|hide|heat|virtuelle Maschinen bereitstellen|One strong server can {} virtual machines for the whole company.|LF9,LF10b
___ a server to the cloud|migrate|imitate|motivate|measure|einen Server in die Cloud umziehen|Next month we will {} a server to the cloud.|LF9,LF10b
___ a prototype|build|bill|burn|breed|einen Prototyp bauen|The designers {} a prototype before they write any code.|LF10a
___ a button|click on|agree on|focus on|carry on|auf eine Schaltfläche klicken|Users must {} a button to send the form.|LF10a
___ a form|submit|subtract|subscribe|suffer|ein Formular absenden|You can only {} a form if all fields are filled in.|LF10a
___ a new app|develop|envelop|devote|depart|eine neue App entwickeln|The team wants to {} a new app for customers.|LF11a,LF10a
___ new software|test|taste|tease|trust|neue Software testen|We always {} new software before the release.|LF11a
___ code changes|commit|omit|commute|admit|Codeänderungen übernehmen (Git)|Developers {} code changes to the repository every day.|LF11a
___ an attack|detect|defect|deduct|direct|einen Angriff erkennen|Good monitoring helps to {} an attack early.|LF11b,LF4
___ log files|analyze|apologize|authorize|advertise|Protokolldateien auswerten|After an incident, experts {} log files.|LF11b,LF10b
___ the project costs|estimate|escalate|escape|establish|die Projektkosten schätzen|We must {} the project costs before we write the offer.|LF12a,LF12b
___ a deadline|meet|meat|mute|melt|einen Termin einhalten|The team works hard to {} a deadline.|LF12a,LF12b,BM
___ customer requirements|define|deny|delete|defend|Kundenanforderungen festlegen|At the start of the project, we {} customer requirements.|LF12a,LF12b,LF2
___ a contract|sign|sing|assign|signal|einen Vertrag unterschreiben|Both partners must {} a contract.|LF1,BM
___ an invoice|pay|play|lay|pray|eine Rechnung bezahlen|The customer has 30 days to {} an invoice.|LF1,BM
___ a job|apply for|ask for|look like|wait for|sich um eine Stelle bewerben|She wants to {} a job in IT support.|LF1
___ the meeting|join|enjoin|jail|jump|an der Besprechung teilnehmen|Click on the link to {} the meeting.|LF1,BM
___ a team|lead|load|lend|leak|ein Team leiten|A project manager must {} a team.|LF1,LF12a,LF12b`,

/* verb | noun | German noun | three wrong forms | example sentence ({} = the noun) | Lernfelder */
nom:`
configure|configuration|Konfiguration|configurement|configured|configurable|The {} of the router took one hour.|LF3
install|installation|Installation|installment|installed|installable|The {} of the printer driver was easy.|LF2
connect|connection|Verbindung|connectment|connected|connective|The {} to the server is very slow today.|LF3
encrypt|encryption|Verschlüsselung|encryptment|encrypted|encrypter|Strong {} protects our customer data.|LF4
authenticate|authentication|Authentifizierung|authenticity|authenticated|authentic|Two-factor {} makes an account safer.|LF4
protect|protection|Schutz|protectment|protected|protective|The company needs better {} against malware.|LF4
detect|detection|Erkennung|detectment|detected|detectable|Early {} of an attack saves time and money.|LF11b,LF4
maintain|maintenance|Wartung|maintainment|maintained|maintainable|The server is offline because of {}.|LF9,LF6
fail|failure|Ausfall|failment|failed|failing|A power {} stopped all machines.|LF9,LF7
perform|performance|Leistung|performation|performed|performer|More memory can improve the {} of a PC.|LF2,LF9
require|requirement|Anforderung|requiration|required|requiring|Low noise is an important {} for this office PC.|LF2,LF12a,LF12b
develop|development|Entwicklung|developation|developed|developmental|The {} of the app takes six months.|LF11a,LF10a
deploy|deployment|Bereitstellung|deployation|deployed|deployable|Tests must be finished before {}.|LF11a
manage|management|Verwaltung|managation|managed|manageable|Good password {} is important in every company.|LF4,LF1
measure|measurement|Messung|measuration|measured|measurable|This {} shows a temperature of 60 degrees.|LF7
replace|replacement|Ersatz|replacation|replaced|replaceable|The customer gets a {} for the broken monitor.|LF6,LF2
equip|equipment|Ausrüstung|equipation|equipped|equipper|All IT {} is in the storage room.|LF2
agree|agreement|Vereinbarung|agreeation|agreed|agreeable|Both companies signed an {} about support times.|LF6,LF1
analyze|analysis|Analyse|analyzation|analyzed|analytic|The {} of the log files shows the error.|LF11b,LF5
decide|decision|Entscheidung|decidement|decided|decisive|The customer needs time for a {}.|LF12a,LF12b,LF1
expand|expansion|Erweiterung|expandment|expanded|expandable|This PC has free slots for memory {}.|LF2,LF7
compress|compression|Komprimierung|compressment|compressed|compressive|File {} saves storage space.|LF8,LF5
transmit|transmission|Übertragung|transmitment|transmitted|transmitter|Data {} over fiber optic cables is very fast.|LF3
permit|permission|Berechtigung|permitment|permitted|permissive|Users need {} to open this folder.|LF4,LF10b
describe|description|Beschreibung|describement|described|descriptive|The ticket has a short {} of the problem.|LF6
subscribe|subscription|Abonnement|subscribement|subscribed|subscriber|The company pays for a software {} every month.|LF1,LF9
solve|solution|Lösung|solvement|solved|solvable|We found a {} for the network problem.|LF6
recover|recovery|Wiederherstellung|recoverment|recovered|recoverable|Fast {} after a crash needs good backups.|LF10b,LF4
deliver|delivery|Lieferung|deliverment|delivered|deliverable|The {} of the laptops is late.|LF2,LF1
discover|discovery|Entdeckung|discoverment|discovered|discoverable|The {} of the bug surprised the team.|LF11a
respond|response|Antwort|respondation|responded|responsive|The server sends a {} to the client.|LF8,LF6
store|storage|Speicher|storement|stored|storable|Videos need a lot of {}.|LF2,LF9
use|usage|Nutzung|usement|used|useful|High CPU {} makes the computer slow.|LF9,LF2
break|breakage|Bruch|breakment|broken|breakable|Good packaging protects hardware against {}.|LF2
verify|verification|Überprüfung|verifyment|verified|verifiable|The {} of your identity takes one minute.|LF4
notify|notification|Benachrichtigung|notifyment|notified|notifiable|Users get a {} when a new ticket is open.|LF6,LF10a
identify|identification|Identifizierung|identifyment|identified|identifiable|Fast {} of the cause helps the support team.|LF6,LF4
classify|classification|Einstufung|classifyment|classified|classifiable|The {} of data shows how much protection it needs.|LF4
normalize|normalization|Normalisierung|normalizement|normalized|normally|Database {} avoids duplicate data.|LF5
virtualize|virtualization|Virtualisierung|virtualizement|virtualized|virtually|Thanks to {}, one computer can run many systems.|LF9,LF10b
automate|automation|Automatisierung|automatement|automated|automatic|In our data center, {} saves a lot of work.|LF7,LF10b
integrate|integration|Integration|integratement|integrated|integrative|The {} of the new system took two weeks.|LF8,LF11a
simulate|simulation|Simulation|simulatement|simulated|simulating|A {} shows how the machine works.|LF7
evaluate|evaluation|Auswertung|evaluatement|evaluated|evaluator|After the test, we write an {} of the results.|LF12a,LF12b,LF2
negotiate|negotiation|Verhandlung|negotiatement|negotiated|negotiable|The {} about the price was difficult.|LF1,BM
apply|application|Bewerbung|applyment|applied|applicable|She sent her {} to three IT companies.|LF1
employ|employment|Beschäftigung|employation|employed|employer|He found {} as a network technician.|LF1
invest|investment|Investition|investation|invested|investor|New servers are a big {} for a small company.|LF1,BM
pay|payment|Zahlung|payation|paid|payable|The invoice says that {} is due in 30 days.|LF1,BM
present|presentation|Präsentation|presentment|presented|presenter|The {} of the project takes 15 minutes.|LF12a,LF12b,BM
document|documentation|Dokumentation|documentment|documented|documentary|Clear {} helps the next technician.|LF12b,LF6,LF3`};
