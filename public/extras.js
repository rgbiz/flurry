// Matching pairs (M), fill-the-blank (B), put-in-order (O), picture questions (P), and topic hints.
(function(){
const M={
 stg:[["@~","User stage"],["@%orders","Table stage"],["@my_stage","Named stage"],["PUT","Upload file"],["GET","Download file"]],
 uns:[["Scoped URL","24 hours, your user"],["Pre-signed URL","Anyone, until it expires"],["Stage file URL","Permanent, needs rights"],["Directory table","File catalog"]],
 cpy:[["Bulk COPY history","64 days"],["Snowpipe history","14 days"],["PURGE","Delete after load"],["FORCE","Load again"],["VALIDATION_MODE","Dry run"]],
 wh:[["XS","1 credit/hr"],["S","2 credits/hr"],["M","4 credits/hr"],["L","8 credits/hr"],["XL","16 credits/hr"]],
 whs:[["Scale up","Complex queries"],["Scale out","Many users"],["Standard policy","Add cluster fast"],["Economy policy","Save credits"],["Resource monitor","Credit limit"]],
 rep:[["Replication group","Read-only copy"],["Failover group","Can be promoted"],["Client Redirect","Same connection URL"],["Refresh","Bring replica up to date"]],
 shr:[["Provider","Pays storage"],["Consumer","Pays query compute"],["Reader account","No Snowflake account"],["Secure view","Hides definition"]],
 tt:[["Time Travel","Self-service history"],["Fail-safe","Snowflake Support only"],["UNDROP","Restore dropped object"],["CLONE","No-copy duplicate"]],
 enc:[["AES-256","Data at rest"],["TLS","Data in transit"],["Tri-Secret Secure","Your key + theirs"],["Rekeying","Re-encrypt old data"]],
 sp:[["Procedure","Run with CALL"],["UDF","Value inside SELECT"],["UDTF","Returns rows"],["Secure UDF","Hides code"]],
 pipe:[["Snowpipe","Files as they arrive"],["Snowpipe Streaming","Rows, no files"],["Bulk COPY","Your warehouse"],["Kafka connector","Topics to tables"]],
 str:[["Stream","Tracks changes"],["Task","Runs on a schedule"],["Dynamic table","Target lag"],["RESUME","Start a new task"]],
 arc:[["Cloud services","Optimizer"],["Compute","Warehouses"],["Storage","Micro-partitions"],["Business Critical","HIPAA"],["Enterprise","Masking"]],
 mp:[["Pruning","Skips partitions"],["Clustering key","Keeps related rows together"],["Low depth","Well clustered"],["Immutable","Never edited in place"]],
 tbl:[["Temporary","Session only"],["Transient","No Fail-safe, persists"],["External","Files in your cloud"],["Materialized view","Stored results"]],
 rol:[["SYSADMIN","Warehouses and databases"],["USERADMIN","Users and roles"],["SECURITYADMIN","Manage grants"],["PUBLIC","Everyone"],["ACCOUNTADMIN","Top of the account"]],
 auth:[["Network policy","IP rules"],["SSO","Identity provider"],["Key pair","Service accounts"],["MFA","Second factor"]],
 gov:[["Masking policy","Hide column values"],["Row access policy","Hide rows"],["Object tag","Label data"],["Access history","Who read what"]],
 mon:[["ACCOUNT_USAGE","One year history"],["INFORMATION_SCHEMA","No delay"],["Budget","Serverless spend"],["Resource monitor","Warehouse spend"]],
 cache:[["Result cache","24 hours"],["Warehouse cache","Lost on suspend"],["Metadata","Fast COUNT(*)"],["Query Profile","Find slow step"]],
 perf:[["Search Optimization","Point lookups"],["Query Acceleration","Big outlier scans"],["Materialized view","Repeated aggregate"],["QUALIFY","Filter window results"]],
 semi:[["VARIANT","Any value"],["OBJECT","Key-value pairs"],["ARRAY","Ordered list"],["FLATTEN","Explode to rows"],["::string","Cast"]],
 mkt:[["Marketplace","Public listings"],["Private listing","Chosen accounts"],["Native App","Runs in consumer account"],["Clean room","No raw rows"]],
 tool:[["Snowsight","Web UI"],["Snowpark","DataFrames"],["Streamlit","Data apps"],["Cortex Analyst","Text to SQL"],["Cortex Search","Text retrieval"]]
};
const B={
 stg:[["PUT file://sales.csv ___ sales;","@%",["@~","@","#"],"@%sales is the sales table's own stage."],["CREATE STAGE s URL='s3://b/p' ___ = my_int;","STORAGE_INTEGRATION",["API_INTEGRATION","NETWORK_POLICY","FILE_FORMAT"],"External stages use a storage integration."]],
 uns:[["CREATE STAGE docs ___ = (ENABLE = TRUE);","DIRECTORY",["CATALOG","STREAM","METADATA"],"DIRECTORY = (ENABLE = TRUE) turns on the directory table."],["ALTER STAGE docs ___;","REFRESH",["RESUME","RECLUSTER","REBUILD"],"REFRESH updates the file list."]],
 cpy:[["COPY INTO t FROM @s ___ = 'CONTINUE';","ON_ERROR",["VALIDATION_MODE","FORCE","PURGE"],"ON_ERROR controls what a bad row does."],["___ INTO @my_stage FROM sales;","COPY",["PUT","GET","INSERT"],"Unloading also uses COPY INTO."]],
 wh:[["ALTER WAREHOUSE wh SET AUTO_SUSPEND = ___;  -- 5 minutes","300",["5","3000","0.5"],"AUTO_SUSPEND is in seconds."],["ALTER WAREHOUSE wh SET WAREHOUSE_SIZE = '___';  -- 4 credits/hr","MEDIUM",["SMALL","LARGE","XSMALL"],"Medium is 4 credits an hour."]],
 whs:[["CREATE WAREHOUSE w MIN_CLUSTER_COUNT=1 ___=4;","MAX_CLUSTER_COUNT",["MAX_CONCURRENCY_LEVEL","WAREHOUSE_SIZE","AUTO_RESUME"],"Min below max means auto-scale."],["ALTER WAREHOUSE w SET SCALING_POLICY = '___';  -- save credits","ECONOMY",["STANDARD","MAXIMIZED","AUTO"],"Economy waits before adding clusters."]],
 rep:[["ALTER FAILOVER GROUP fg ___;  -- promote in target","PRIMARY",["PROMOTE","RESUME","CLONE"],"PRIMARY promotes it."],["CREATE DATABASE db_copy AS ___ OF org.acct1.db;","REPLICA",["CLONE","SHARE","MIRROR"],"AS REPLICA OF creates a secondary database."]],
 shr:[["GRANT SELECT ON TABLE t TO ___ s;","SHARE",["ROLE","USER","ACCOUNT"],"Privileges are granted to the share."],["CREATE DATABASE d FROM ___ provider.s;","SHARE",["STAGE","REPLICA","LISTING FILE"],"The consumer creates one database from the share."]],
 tt:[["SELECT * FROM t AT (___ => -3600);","OFFSET",["TIMESTAMP","STATEMENT","DAYS"],"OFFSET is seconds back from now."],["CREATE TABLE t2 ___ t;","CLONE",["COPY","LIKE REPLICA","SHARE"],"CLONE is zero-copy."]],
 enc:[["CREATE STAGE s ENCRYPTION = (TYPE = '___');  -- server-side only","SNOWFLAKE_SSE",["SNOWFLAKE_FULL","TLS","AES_NONE"],"SSE is server-side encryption."]],
 sp:[["CREATE PROCEDURE p() ... EXECUTE AS ___;  -- use the runner's rights","CALLER",["OWNER","USER","ADMIN"],"Caller's rights."],["___ my_proc('2026-01-01');","CALL",["SELECT","EXEC FUNCTION","RUN"],"Procedures are called."]],
 pipe:[["CREATE PIPE p ___ = TRUE AS COPY INTO t FROM @s;","AUTO_INGEST",["AUTO_RESUME","SERVERLESS","FORCE"],"AUTO_INGEST uses cloud event notifications."]],
 str:[["CREATE ___ s ON TABLE orders;","STREAM",["TASK","PIPE","STAGE"],"A stream tracks changes."],["ALTER TASK t ___;","RESUME",["START","ENABLE","RUN ONCE"],"Tasks start suspended."]],
 rol:[["___ ROLE analyst TO USER rob;","GRANT",["ASSIGN","ADD","ALTER"],"Roles are granted to users."]],
 semi:[["SELECT f.value FROM t, LATERAL ___(input => t.v:items) f;","FLATTEN",["SPLIT","UNNEST","PARSE_JSON"],"FLATTEN makes one row per element."]],
 perf:[["SELECT * FROM t ___ ROW_NUMBER() OVER (PARTITION BY id ORDER BY ts DESC) = 1;","QUALIFY",["HAVING","WHERE","FILTER"],"QUALIFY filters window results."]]
};

const O={
 stg:[["Load a laptop file into a table",["Create a named stage","PUT the file to the stage","COPY INTO the table","Query the table"],"Stage, upload, load, check."]],
 cpy:[["Load safely",["Define the file format","Stage the files","Run COPY with VALIDATION_MODE","Run the real COPY"],"Check before you load."]],
 wh:[["From idle to idle",["A query arrives","Warehouse auto-resumes","Query runs","Idle time passes","Warehouse auto-suspends"],"Resume on demand, suspend when idle."]],
 rep:[["Set up and use failover",["Create a failover group in the source","Create the secondary in the target","Refresh the secondary","Promote it when the primary fails"],"Create, copy, refresh, promote."]],
 shr:[["Share a table",["Create the share","Grant objects to the share","Add the consumer account","Consumer creates a database from it"],"Provider builds, consumer mounts."]],
 tt:[["A table's data life, newest first",["Active data","Time Travel window","Fail-safe window","Purged for good"],"Fail-safe starts after Time Travel."]],
 arc:[["Editions, lowest to highest",["Standard","Enterprise","Business Critical","Virtual Private Snowflake"],"Each includes the one before."]],
 rol:[["Give a new analyst access",["Create a custom role","Grant USAGE and SELECT to the role","Grant the role to the user","User runs USE ROLE"],"Privileges go to roles."]],
 enc:[["Key hierarchy, top down",["Root key","Account master key","Table master key","File key"],"Each key protects the next."]],
 str:[["Change pipeline",["Rows change in the source","Stream records the change","Task sees the stream has data","Task merges into the target"],"Stream plus task."]]
};
/* ---- drawings ---- */
const svg=(b,h=130,w=300)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="diagram">${b}</svg>`;
const box=(x,y,w,h,t,f='#23405f',c='#eaf6ff')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${f}" stroke="#7fd4ff" stroke-width="2"/>`+(t?`<text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" font-size="12" font-weight="800" fill="${c}">${t}</text>`:'');
const txt=(x,y,t,s=11,c='#9fc3de')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" fill="${c}">${t}</text>`;
const arr=(x1,y1,x2,y2,d)=>{const a=Math.atan2(y2-y1,x2-x1),p=k=>`${x2-9*Math.cos(a+k)},${y2-9*Math.sin(a+k)}`;return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#7fd4ff" stroke-width="3" ${d?'stroke-dasharray="6 5"':''} fill="none"/><path d="M${x2} ${y2}L${p(.5)} ${p(-.5)}Z" fill="#7fd4ff"/>`};
const Q=(x,y,w,h)=>box(x,y,w,h,'?','#ffd166','#1a2b40');
const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="7" fill="#ff8fab"/><rect x="${x-6}" y="${y+8}" width="12" height="11" rx="5" fill="#ff8fab"/>`;
const queue=[0,1,2,3].map(i=>dot(12+i*17,30)).join('');
const big=svg(queue+arr(80,40,102,40)+box(108,6,90,80,'XL'),92,210);
const many=svg(queue+arr(80,40,102,40)+[0,1,2].map(i=>box(108,6+i*28,90,22,'M')).join(''),92,210);
const off=svg(queue+box(108,6,90,80,'z z z','#1a2b40','#6f8aa3'),92,210);
const roles=(a,b)=>svg(box(90,4,120,28,'ACCOUNTADMIN')+(a?Q(20,56,120,28):box(20,56,120,28,'SECURITYADMIN'))+box(160,56,120,28,'SYSADMIN')+(b?Q(20,108,120,28):box(20,108,120,28,'USERADMIN'))+box(160,108,120,28,'custom roles')+arr(80,56,120,34)+arr(220,56,180,34)+arr(80,108,80,86)+arr(220,108,220,86),140);
const pics={
 flow:q=>svg(box(4,44,76,40,'Laptop')+arr(82,64,110,64)+box(112,44,76,40,'Stage')+arr(190,64,218,64)+box(220,44,76,40,'Table')+(q===1?Q(83,12,26,24):txt(96,30,'PUT'))+(q===2?Q(191,12,26,24):txt(204,30,'COPY')),96),
 layers:svg(Q(50,6,200,32)+box(50,46,200,32,'Compute')+box(50,86,200,32,'Database storage')),
 timeline:svg(box(6,40,90,40,'Active')+box(100,40,100,40,'Time Travel')+Q(204,40,90,40)+txt(150,100,'1 to 90 days')+txt(249,100,'7 days')),
 clone:svg(box(20,6,100,30,'SALES')+box(180,6,100,30,'SALES_DEV')+[0,1,2,3].map(i=>box(62+i*46,88,38,32,'')).join('')+arr(70,38,110,84)+arr(230,38,190,84)+txt(150,66,'same partitions')),
 share:svg(box(10,30,110,70,'Provider data')+box(180,30,110,70,'Consumer')+arr(178,65,124,65,1)+txt(150,22,'no copy')),
 repl:svg(txt(62,16,'us-east')+txt(238,16,'eu-west')+box(12,28,100,60,'sales DB')+box(188,28,100,60,'sales DB copy')+arr(116,58,184,58)+txt(150,48,'refresh'),100),
 roleSec:roles(1,0), roleUser:roles(0,1),
 prune:svg(['Jan','Feb','Mar','Apr','May'].map((m,i)=>box(8+i*58,40,52,50,m,i===2?'#2bb3a3':'#1a2b40',i===2?'#08202a':'#6f8aa3')).join('')+txt(150,22,"WHERE month = 'Mar'",13)+txt(150,112,'only one is read')),
 spill:svg(box(10,8,280,116,'','#14263a')+txt(150,30,'Query Profile',13,'#eaf6ff')+`<rect x="28" y="46" width="220" height="18" rx="5" fill="#ff8fab"/>`+txt(138,59,'Sort  88%',11,'#2a0f1a')+`<rect x="28" y="72" width="34" height="18" rx="5" fill="#7fd4ff"/>`+txt(150,112,'Spilled to remote storage: 40 GB',12,'#ffd166'),132),
 flat:svg(box(8,36,110,56,'["a","b","c"]')+arr(122,64,176,64)+Q(128,28,40,26)+[0,1,2].map((i)=>box(182,14+i*36,90,30,'abc'[i])).join('')),
 pipe:svg(box(4,44,72,40,'Bucket')+arr(78,64,108,64)+txt(93,36,'event')+Q(112,44,76,40)+arr(190,64,218,64)+box(222,44,72,40,'Table')),
 stream:svg(box(4,40,74,40,'Orders')+arr(80,60,104,60)+Q(108,40,68,40)+arr(178,60,202,60)+box(206,40,44,40,'Task')+arr(252,60,266,60)+box(268,40,30,40,'T2')+txt(142,100,'holds the changes')),
 dir:svg(box(8,30,80,70,'PDFs')+arr(92,65,120,65)+box(126,8,168,28,'path | size | url','#14263a')+[0,1,2].map(i=>box(126,42+i*28,168,24,['a.pdf | 2 MB','b.pdf | 1 MB','c.pdf | 4 MB'][i])).join('')),
 keys:svg(Q(105,4,90,28)+box(95,46,110,28,'Account key')+box(95,88,110,28,'Table key')+arr(150,34,150,44)+arr(150,76,150,86),122),
 mask:svg(['name  | email','Ana   | *****','Ben   | *****','Cy    | *****'].map((r,i)=>box(60,4+i*30,180,26,r,i?'#23405f':'#14263a')).join('')),
 rows:svg(['region | sales','EMEA   |  40','APAC   |  hidden','AMER   |  hidden'].map((r,i)=>box(60,4+i*30,180,26,r,i>1?'#121d2b':'#23405f',i>1?'#4d647b':'#eaf6ff')).join(''))
};
// [topic, prompt, picture, correct, wrong, why]
const P=[
 ['wh','One huge query is slow. Tap the fix.',null,[big],[many,off],'A bigger warehouse gives one query more power.'],
 ['whs','Lots of users are queuing. Tap the fix.',null,[many],[big,off],'More clusters serve more users at once.'],
 ['stg','Which command is the missing arrow?',pics.flow(1),['PUT'],['GET','COPY INTO','LIST'],'PUT uploads into a stage.'],
 ['cpy','Which command is the missing arrow?',pics.flow(2),['COPY INTO'],['PUT','GET','MERGE'],'COPY INTO loads staged files.'],
 ['arc','Name the missing layer.',pics.layers,['Cloud services'],['Fail-safe','Snowsight','Marketplace'],'Cloud services sits above compute and storage.'],
 ['tt','What is the yellow 7-day zone?',pics.timeline,['Fail-safe'],['Result cache','Clone window','Replication'],'Fail-safe follows Time Travel.'],
 ['tt','What feature is this?',pics.clone,['Zero-copy clone'],['Data share','Replication','Materialized view'],'Both tables point at the same micro-partitions.'],
 ['shr','What is this?',pics.share,['Secure Data Sharing'],['Database replication','PUT and GET','Snowpipe'],'The consumer reads the provider data without a copy.'],
 ['rep','What is this?',pics.repl,['Replication'],['Direct share','Zero-copy clone','External table'],'A real copy in another region, refreshed.'],
 ['rol','Fill the missing role.',pics.roleSec,['SECURITYADMIN'],['USERADMIN','PUBLIC','ORGADMIN'],'SECURITYADMIN sits under ACCOUNTADMIN and over USERADMIN.'],
 ['rol','Fill the missing role.',pics.roleUser,['USERADMIN'],['SYSADMIN','PUBLIC','ACCOUNTADMIN'],'USERADMIN rolls up to SECURITYADMIN.'],
 ['mp','What is Snowflake doing here?',pics.prune,['Pruning'],['Spilling','Flattening','Masking'],'Metadata lets it skip partitions.'],
 ['cache','Best first fix for this query?',pics.spill,['Use a bigger warehouse'],['Add more clusters','Turn off result cache','Lower auto-suspend'],'Spilling means it ran short of memory.'],
 ['semi','Which function goes in the box?',pics.flat,['FLATTEN'],['SPLIT','PARSE_JSON','LISTAGG'],'One row per array element.'],
 ['pipe','What is in the yellow box?',pics.pipe,['Snowpipe'],['Stream','Share','Sequence'],'An event tells the pipe to load the new file.'],
 ['str','What is in the yellow box?',pics.stream,['Stream'],['Stage','Pipe','Clone'],'The stream holds changes until the task uses them.'],
 ['uns','The list on the right is a...',pics.dir,['Directory table'],['External table','Stream','Query Profile'],'It catalogs the files in a stage.'],
 ['enc','Which key sits at the top?',pics.keys,['Root key'],['File key','User password','Stage key'],'The root key protects the account keys.'],
 ['gov','Which policy made this?',pics.mask,['Masking policy'],['Row access policy','Network policy','Aggregation policy'],'Columns are masked, rows remain.'],
 ['gov','APAC and AMER are hidden from this role. Which policy?',pics.rows,['Row access policy'],['Masking policy','Projection policy','Password policy'],'Row access policies filter rows.']
];
const TIPS={
 stg:'@~ is you, @% is a table, @name is a thing you made.',uns:'Scoped = 24h and yours. Pre-signed = anyone. File URL = permanent.',cpy:'Bulk remembers 64 days, pipes 14.',
 wh:'Every size up doubles the credits.',whs:'Up for hard queries, out for crowds.',rep:'Copies are read-only until promoted. Failover needs Business Critical.',
 shr:'Sharing copies nothing. Consumer pays compute, except reader accounts.',tt:'Default 1 day, max 90. Then 7 days of Fail-safe.',enc:'Always on. Your own key means Business Critical.',
 sp:'CALL a procedure, SELECT a function.',pipe:'Snowpipe is serverless.',str:'Streams remember, tasks act.',arc:'Services think, warehouses work, storage keeps.',
 mp:'Metadata drives pruning.',tbl:'Temporary dies with the session. Transient stays, without Fail-safe.',rol:'Privileges to roles, roles to users.',auth:'The most specific rule wins, and blocked beats allowed.',
 gov:'Masking = columns. Row access = rows.',mon:'ACCOUNT_USAGE is long but late.',cache:'Results live in services, data cache in the warehouse.',perf:'Needle in a haystack = Search Optimization.',
 semi:'Colon in, double colon to cast.',mkt:'The data or app goes to the consumer.',tool:'Analyst writes SQL, Search finds text.'
};
window.EXTRAS={M,B,O,P,TIPS};
})();
