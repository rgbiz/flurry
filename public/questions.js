// Flurry question bank. Own wording. Row: [question, reworded question, [correct], [wrong], why]
// Ids are topicId + position: add new rows at the END of a topic, never reorder.
window.UNITS = [
 {name:"Stages and files", color:"blue", topics:[
  {id:"stg", name:"Stages", q:[
   ["Which stage does every user get automatically?","You never created a stage, yet you have a personal one. Which is it?",["User stage (@~)"],["Table stage (@%name)","Named internal stage","External stage"],"Every user gets a user stage, written @~. It can't be altered or dropped."],
   ["How do you reference the table stage of a table named ORDERS?","Which path points at the built-in stage of the ORDERS table?",["@%ORDERS"],["@~ORDERS","@ORDERS","@#ORDERS"],"@% means table stage, @~ user stage, @name a named stage."],
   ["Several users need to load files into several tables. Which stage fits best?","Which internal stage can be shared by many users and feed many tables?",["Named internal stage"],["User stage","Table stage","Temporary table"],"A named stage is its own object: you can grant access and reuse it for any table."],
   ["Which command uploads a file from your laptop to an internal stage?","A CSV sits on your computer. What moves it into an internal stage?",["PUT"],["GET","COPY INTO table","INSERT"],"PUT uploads, GET downloads, COPY INTO loads from the stage into a table."],
   ["Which command downloads files from an internal stage to your computer?","Unloaded files sit in an internal stage. What brings them to your laptop?",["GET"],["PUT","COPY INTO location","LIST"],"GET downloads from internal stages. It does not work from a Snowsight worksheet."],
   ["What does PUT do to an uncompressed CSV by default?","You PUT a plain .csv with default settings. What happens on the way up?",["Compresses it with gzip"],["Converts it to Parquet","Leaves it unchanged","Splits it into micro-partitions"],"AUTO_COMPRESS is TRUE by default, so files are gzipped."],
   ["What lets an external stage reach cloud storage without keeping keys in the stage?","Security wants no cloud credentials inside stage definitions. What do you use?",["Storage integration"],["API integration","Network policy","File format"],"A storage integration holds the cloud identity, so no secrets live in the stage."],
   ["Which TWO are true of a table stage?","Pick the TWO correct statements about @% stages.",["It can't be altered or dropped","It holds files for that one table"],["It is shared by all tables in the schema","It can be granted to other roles on its own"],"Table stages are built in and tied to one table."],
   ["Which commands work on files in a stage? Choose TWO.","Pick the TWO commands you can run against staged files.",["LIST","REMOVE"],["TRUNCATE","UNDROP"],"LIST shows staged files and REMOVE deletes them."],
   ["Which stage type can NOT be used by Snowpipe?","Snowpipe works with every stage below except one. Which?",["User stage"],["Named internal stage","Table stage","Named external stage"],"Pipes can't read from user stages."]
  ]},
  {id:"uns", name:"Unstructured files", q:[
   ["What gives you a queryable catalog of the files in a stage?","You want to SELECT file names and sizes from a stage. What do you enable?",["Directory table"],["External table","Materialized view","Stream on a table"],"A directory table stores file-level metadata: path, size, last modified, file URL."],
   ["After files are added to an internal stage, how do you update its directory table?","The directory table is missing new files. Which fixes it manually?",["ALTER STAGE ... REFRESH"],["ALTER TABLE ... RECLUSTER","ALTER PIPE ... RESUME","COPY INTO ... FORCE = TRUE"],"Refresh the stage's directory metadata with ALTER STAGE name REFRESH."],
   ["Which function makes a temporary URL that anyone holding it can open, with an expiry you set?","A partner without a Snowflake login needs a link to one staged file. Which function?",["GET_PRESIGNED_URL"],["BUILD_STAGE_FILE_URL","BUILD_SCOPED_FILE_URL","GET_STAGE_LOCATION"],"A pre-signed URL works for anyone with the link until it expires (default 3600 seconds)."],
   ["Which function returns a URL that lasts 24 hours and only works for the user who generated it?","A secure view should hand out short-lived file links tied to the requester. Which function?",["BUILD_SCOPED_FILE_URL"],["BUILD_STAGE_FILE_URL","GET_PRESIGNED_URL","GET_ABSOLUTE_PATH"],"Scoped URLs expire in 24 hours and are tied to the user."],
   ["Which URL type is permanent but still requires privileges on the stage?","You need a long-lived file link that still respects stage permissions. Which function?",["BUILD_STAGE_FILE_URL"],["BUILD_SCOPED_FILE_URL","GET_PRESIGNED_URL","SYSTEM$URL"],"A stage file URL does not expire, but the caller needs rights on the stage."],
   ["Which are unstructured data? Choose TWO.","Pick the TWO file types Snowflake treats as unstructured.",["PDF contracts","Audio recordings"],["JSON events","Parquet files"],"JSON and Parquet are semi-structured. PDFs, images and audio are unstructured."],
   ["How can you run your own parsing logic over staged PDFs inside Snowflake?","You want custom code to pull text out of staged documents. What fits?",["A Python or Java UDF that reads the files"],["A materialized view","A clustering key","A resource monitor"],"UDFs and procedures can open staged files and process them."],
   ["How do you query a directory table for stage @docs?","Which statement lists the file catalog of stage @docs?",["SELECT * FROM DIRECTORY(@docs);"],["SELECT * FROM @docs.DIRECTORY;","SHOW DIRECTORY docs;","LIST TABLE docs;"],"Wrap the stage name in DIRECTORY()."],
   ["Which internal stage encryption is needed for pre-signed URLs to return readable files?","Files opened through a pre-signed URL from an internal stage look corrupted. Which encryption type should the stage use?",["SNOWFLAKE_SSE (server-side only)"],["SNOWFLAKE_FULL","No encryption","AWS_CSE"],"Client-side encryption (the SNOWFLAKE_FULL default) leaves files unreadable outside Snowflake clients."],
   ["Which Snowflake capability extracts text and layout from staged documents with AI?","You need the text out of thousands of staged PDFs using built-in AI. What fits?",["AI_PARSE_DOCUMENT"],["PARSE_JSON","FLATTEN","INFER_SCHEMA"],"AI_PARSE_DOCUMENT reads documents. PARSE_JSON only handles JSON text."]
  ]},
  {id:"cpy", name:"Loading with COPY", q:[
   ["What is the default ON_ERROR behavior for a bulk COPY INTO table?","A bulk load hits a bad row and you set nothing. What happens?",["ABORT_STATEMENT"],["SKIP_FILE","CONTINUE","SKIP_ROW"],"Bulk COPY aborts by default. Snowpipe defaults to SKIP_FILE."],
   ["How long does a table keep bulk load metadata that stops the same file loading twice?","COPY skips a file it already loaded. For how many days does it remember?",["64 days"],["14 days","1 day","365 days"],"Bulk COPY: 64 days on the table. Snowpipe: 14 days on the pipe."],
   ["Which option checks files for errors without loading any rows?","You want a dry run before a big load. What do you add to COPY?",["VALIDATION_MODE"],["ON_ERROR = CONTINUE","PURGE = TRUE","FORCE = TRUE"],"VALIDATION_MODE returns errors or sample rows and loads nothing."],
   ["What compressed file size does Snowflake recommend for loading?","You're splitting a huge export for fast parallel loads. Target size per file?",["About 100 to 250 MB"],["About 1 to 5 MB","About 5 to 10 GB","As large as possible"],"Files around 100-250 MB compressed load well in parallel."],
   ["Which COPY option deletes staged files after a successful load?","You want the stage cleaned automatically once rows are in. Which option?",["PURGE = TRUE"],["FORCE = TRUE","TRUNCATECOLUMNS = TRUE","SINGLE = TRUE"],"PURGE removes files after they load."],
   ["Which are allowed while transforming data inside COPY? Choose TWO.","Pick the TWO things a COPY transformation can do.",["Reorder columns","Cast data types"],["Join another table","GROUP BY"],"COPY supports light reshaping only: no joins, filters or aggregation."],
   ["Which file formats can Snowflake UNLOAD to? Choose TWO.","COPY INTO a location can write which TWO formats?",["Parquet","JSON"],["XML","ORC"],"Unload supports CSV, JSON and Parquet."],
   ["What does FORCE = TRUE do on COPY?","Why would a re-run with FORCE = TRUE create duplicate rows?",["Reloads files even if already loaded"],["Skips files with errors","Loads past warehouse limits","Overwrites the table first"],"FORCE ignores load metadata, so the same rows load again."],
   ["Which function detects column names and types from staged Parquet files?","You want to create a table that matches staged files without typing columns. Which function?",["INFER_SCHEMA"],["FLATTEN","VALIDATE","GET_DDL"],"INFER_SCHEMA reads the files and returns column definitions."]
  ]}
 ]},
 {name:"Virtual warehouses", color:"violet", topics:[
  {id:"wh", name:"Warehouse basics", q:[
   ["How is warehouse compute billed?","A warehouse starts, runs 10 seconds, then suspends. What is the billing rule?",["Per second, 60 second minimum per start"],["Per query","Per hour, rounded up","Per GB scanned"],"Billing is per second with a 60 second minimum each time it resumes."],
   ["How many credits per hour does a Medium Gen1 standard warehouse use?","XS is 1 credit an hour. What is Medium?",["4"],["2","3","8"],"Each size doubles: XS 1, S 2, M 4, L 8."],
   ["What happens to running queries when you resize a warehouse?","You go from S to L mid-query. What does the running query get?",["It finishes on the old size"],["It restarts on the new size","It is cancelled","It pauses until the resize ends"],"New size applies to queued and new queries only."],
   ["What is lost when a warehouse suspends?","Auto-suspend kicks in. Which cache is cleared?",["Its local disk cache"],["The result cache","Table metadata","Query history"],"The warehouse cache lives on its compute. The result cache is in cloud services."],
   ["Large, slow, complex queries are spilling to disk. What helps most?","A heavy sort runs out of memory on one warehouse. Best fix?",["Scale up to a bigger size"],["Add more clusters","Lower auto-suspend","Add a resource monitor"],"Bigger size = more memory and compute per query."],
   ["Which operation can usually run without a running warehouse?","Your warehouse is suspended and stays that way. Which can still be answered?",["SELECT COUNT(*) on a table"],["A join of two large tables","An UPDATE","COPY INTO a table"],"Row counts come from metadata in cloud services."],
   ["Which TWO settings let a warehouse stop and start by itself?","Pick the TWO parameters that control automatic pausing and waking.",["AUTO_SUSPEND","AUTO_RESUME"],["SCALING_POLICY","MAX_CONCURRENCY_LEVEL"],"AUTO_SUSPEND stops after idle time. AUTO_RESUME wakes on a new query."],
   ["What unit is AUTO_SUSPEND set in?","AUTO_SUSPEND = 300 means what?",["Seconds"],["Minutes","Milliseconds","Credits"],"300 means five minutes."],
   ["Which warehouse type is meant for memory-heavy work such as ML training?","Training a model in Snowpark runs out of memory. Which warehouse type?",["Snowpark-optimized"],["Economy","Multi-cluster","Serverless"],"Snowpark-optimized warehouses give much more memory per node."],
   ["Why give ETL and BI dashboards separate warehouses?","Dashboards slow down whenever loads run. Why does a second warehouse fix it?",["They stop competing for the same compute"],["They share one result cache faster","Storage gets cheaper","Queries no longer need privileges"],"Warehouses are isolated but read the same data."]
  ]},
  {id:"whs", name:"Scaling and clusters", q:[
   ["Many users are queuing at 9am. What helps most?","Simple queries wait in line because of too many users. Best fix?",["Multi-cluster warehouse"],["A bigger warehouse size","A shorter auto-suspend","A transient table"],"Scale out for concurrency, up for complex queries."],
   ["Which edition is the minimum for multi-cluster warehouses?","A Standard edition customer wants auto-scaling clusters. What do they need at least?",["Enterprise"],["Standard is enough","Business Critical","Virtual Private Snowflake"],"Multi-cluster is Enterprise and above."],
   ["What happens when MIN and MAX cluster counts are equal (and above 1)?","MIN_CLUSTER_COUNT = MAX_CLUSTER_COUNT = 3. What mode is this?",["Maximized: all clusters run when it is on"],["Auto-scale: clusters start as needed","Economy mode","The statement fails"],"Equal min and max means Maximized mode."],
   ["Which scaling policy starts a new cluster as soon as queries queue?","You want the least queuing and accept more credits. Which policy?",["Standard"],["Economy","Maximized","Spot"],"Standard favors performance. Economy waits to save credits."],
   ["When does the Economy policy start another cluster?","Under Economy, what must be true before a cluster is added?",["Enough queued work to keep it busy about 6 minutes"],["As soon as one query queues","When the warehouse is 50% busy","Only when you run ALTER"],"Economy adds a cluster only if it would stay busy for at least 6 minutes."],
   ["A 3-cluster Medium warehouse has all clusters running for an hour. Credits used?","Medium is 4 credits an hour. Three clusters for one hour costs?",["12"],["4","8","16"],"Credits = size rate x running clusters."],
   ["What does a resource monitor do?","Finance wants warehouses to stop at a credit limit. What do you set up?",["Tracks credits and can notify or suspend"],["Speeds up queued queries","Encrypts warehouse cache","Resizes warehouses automatically"],"Resource monitors watch warehouse credits and act at thresholds."],
   ["Which role can create a resource monitor by default?","Who is allowed to create resource monitors out of the box?",["ACCOUNTADMIN"],["SYSADMIN","USERADMIN","PUBLIC"],"Only ACCOUNTADMIN creates them."],
   ["Which parameter cancels a query that runs too long?","Runaway queries burn credits for hours. Which parameter caps run time?",["STATEMENT_TIMEOUT_IN_SECONDS"],["AUTO_SUSPEND","STATEMENT_QUEUED_TIMEOUT_IN_SECONDS","DATA_RETENTION_TIME_IN_DAYS"],"The statement timeout caps execution. The queued timeout caps waiting in line."],
   ["What does Query Acceleration Service help with most?","Occasional huge scans with selective filters slow a warehouse. What can offload part of them?",["Large outlier scans"],["Many tiny lookups waiting in queue","Slow dashboard logins","Loading files with errors"],"QAS adds serverless compute for big scan-heavy queries."]
  ]}
 ]},
 {name:"Copies and sharing", color:"coral", topics:[
  {id:"rep", name:"Replication and failover", q:[
   ["Which edition is the minimum for failover and failback?","A bank wants to promote a replica in another region. Which edition at least?",["Business Critical"],["Standard","Enterprise","Any edition"],"Database replication works everywhere. Failover needs Business Critical."],
   ["What can a Standard edition account replicate? Choose TWO.","Pick the TWO object types replication covers on every edition.",["Databases","Shares"],["Users and roles","Warehouses"],"Account objects like users, roles and warehouses need Business Critical."],
   ["Before failover, a secondary database is:","Can you write to a replica that hasn't been promoted?",["Read-only"],["Fully read-write","Invisible until failover","Writable only by ACCOUNTADMIN"],"Secondaries are read-only until promoted."],
   ["Which object allows the secondary to be promoted to primary?","You need a group you can fail over to read-write. Which do you create?",["Failover group"],["Replication group","Resource group","Share"],"A replication group gives read access only. A failover group can be promoted."],
   ["What keeps client connection strings unchanged when you switch to another account?","Apps should follow a failover without being reconfigured. What feature?",["Client Redirect"],["Network policy","Storage integration","Reader account"],"Client Redirect uses a connection URL you can point at another account."],
   ["How does a secondary get newer data from the primary?","What brings a replica up to date?",["A refresh, manual or scheduled"],["It reads the primary live","Fail-safe copies it nightly","Consumers push changes"],"Replicas are refreshed on demand or on a replication schedule."],
   ["Replication can go across which of these? Choose TWO.","Pick the TWO boundaries replication can cross.",["Regions","Cloud providers"],["Different organizations","Editions with no Snowflake account"],"Replication is between accounts in the same organization, across regions and clouds."],
   ["What costs does replication create? Choose TWO.","Replicating to another cloud adds which TWO charges?",["Data transfer","Compute for the refresh"],["A fee per user","A fee per query on the primary"],"You pay to move the data, refresh it and store the copy."],
   ["Which command promotes a secondary failover group?","The primary region is down. What do you run in the secondary account?",["ALTER FAILOVER GROUP ... PRIMARY"],["ALTER DATABASE ... CLONE","UNDROP DATABASE","ALTER SHARE ... ADD ACCOUNTS"],"Run it in the target account to make it primary."],
   ["How is replication different from data sharing?","Which statement about replication versus sharing is true?",["Replication physically copies data to another account"],["Sharing copies data, replication does not","Both copy nothing","Replication only works inside one account"],"Shares point at the provider's data. Replicas are real copies."]
  ]},
  {id:"shr", name:"Data sharing", q:[
   ["How much data is copied to a consumer in a direct share?","A provider shares a 5 TB database in the same region. How much is duplicated?",["None"],["All 5 TB","Only new rows","A compressed copy"],"Sharing is metadata only, so changes appear right away."],
   ["In a normal share, who pays for the compute to query the data?","Your customer runs heavy queries on your shared tables. Whose credits?",["The consumer"],["The provider","Split evenly","Snowflake"],"Provider pays storage, consumer pays compute."],
   ["How do you share data with someone who has no Snowflake account?","Your client has no Snowflake account but needs your shared data. What do you create?",["Reader account"],["Failover group","Database role","External stage"],"A reader account is a managed account for non-Snowflake customers."],
   ["Who pays compute used in a reader account?","A reader account runs queries. Who is billed?",["The provider"],["The reader","Nobody","The cloud vendor"],"The provider created it and pays for it."],
   ["Which TWO are true for a consumer of shared data?","Pick the TWO correct statements about an imported database.",["It is read-only","One database can be created per share"],["It can be cloned","Time Travel works on it"],"No writes, clones or Time Travel on imported data."],
   ["Which kind of view can be added to a share by default?","You want to share a filtered view and hide its definition. Which view type?",["Secure view"],["Standard view","Temporary view","Any view"],"Shares expect secure views, which hide the definition and underlying data."],
   ["A consumer is in a different region. Which works? Choose TWO.","How can you get shared data to another region? Pick TWO.",["A listing with auto-fulfillment","Replicate the database, then share"],["A direct share as is","A temporary table clone"],"Direct shares are same-region only."],
   ["Which role creates shares by default?","Who can run CREATE SHARE out of the box?",["ACCOUNTADMIN"],["PUBLIC","SYSADMIN","USERADMIN"],"ACCOUNTADMIN, or a role granted CREATE SHARE."],
   ["Which command adds a consumer to a share?","The share is built. How do you let account XY12345 in?",["ALTER SHARE ... ADD ACCOUNTS"],["GRANT ROLE ... TO ACCOUNT","ALTER ACCOUNT ... ADD SHARE","CREATE USER ... IN SHARE"],"Grant objects to the share, then add accounts to it."],
   ["The provider adds rows to a shared table. When does the consumer see them?","How fresh is data in a direct share?",["Right away"],["After a nightly refresh","When the consumer re-imports","After 24 hours"],"Consumers query the provider's live data."]
  ]}
 ]},
 {name:"Protect and program", color:"teal", topics:[
  {id:"tt", name:"Time Travel and cloning", q:[
   ["What is the maximum Time Travel retention for a permanent table on Enterprise?","Enterprise edition, permanent table: how far back can Time Travel go?",["90 days"],["1 day","7 days","365 days"],"Standard: up to 1 day. Enterprise permanent: up to 90."],
   ["What is the default Time Travel retention?","You set nothing. How long can you look back?",["1 day"],["0 days","7 days","90 days"],"DATA_RETENTION_TIME_IN_DAYS defaults to 1."],
   ["How long is Fail-safe for permanent tables?","After Time Travel ends, how long is the Fail-safe window?",["7 days"],["1 day","14 days","90 days"],"Fail-safe is a fixed 7 days."],
   ["Who can recover data from Fail-safe?","Data fell out of Time Travel. Who can get it back within Fail-safe?",["Only Snowflake Support"],["Any ACCOUNTADMIN","The table owner with UNDROP","SYSADMIN"],"Fail-safe is not self-service."],
   ["Which table types have NO Fail-safe? Choose TWO.","Pick the TWO table types that skip Fail-safe.",["Transient","Temporary"],["Permanent","Permanent clustered"],"Transient and temporary tables save storage cost by skipping Fail-safe."],
   ["Which command brings back a dropped table?","Someone ran DROP TABLE an hour ago. Fix?",["UNDROP TABLE"],["ROLLBACK","ALTER TABLE ... RESTORE","RECOVER TABLE"],"UNDROP works while the table is still within Time Travel."],
   ["What does a zero-copy clone cost in storage at creation?","You clone a 2 TB table. Extra storage right away?",["Nothing extra"],["2 TB","1 TB","The Fail-safe amount only"],"The clone points to the same micro-partitions until data changes."],
   ["Which clauses query past data? Choose TWO.","Pick the TWO valid Time Travel keywords.",["AT","BEFORE"],["SINCE","ASOF"],"Use AT or BEFORE with TIMESTAMP, OFFSET or STATEMENT."],
   ["How do you see a table as it was before a specific bad UPDATE?","You have the query ID of a bad DELETE. Which clause returns the rows before it?",["BEFORE (STATEMENT => '<query id>')"],["AT (OFFSET => 0)","UNDROP (STATEMENT)","SINCE '<query id>'"],"BEFORE STATEMENT gives the state just before that query."],
   ["After cloning, you update the clone. What happens to the source?","Dev edits a cloned table. Does production change?",["Nothing, they are independent"],["Source updates too","Source becomes read-only","Both lose Time Travel"],"Changes write new micro-partitions for the clone only."]
  ]},
  {id:"enc", name:"Encryption", q:[
   ["Which data does Snowflake encrypt at rest by default?","Do you need to turn encryption on for tables?",["All of it, automatically"],["Only tables you flag","Only on Business Critical","Only internal stages you choose"],"Encryption at rest and in transit is always on."],
   ["What is the minimum edition for Tri-Secret Secure?","A customer wants their own key involved in encryption. Which edition at least?",["Business Critical"],["Standard","Enterprise","It needs no edition"],"Tri-Secret Secure is Business Critical and above."],
   ["What does Tri-Secret Secure combine?","What makes up the composite master key in Tri-Secret Secure?",["A customer-managed key and a Snowflake key"],["Two Snowflake passwords","A network policy and MFA","A user key pair and a role"],"Revoking the customer key makes the data unreadable."],
   ["How does Snowflake organize its encryption keys?","Which best describes Snowflake's key model?",["A hierarchy of root, account, table and file keys"],["One key for all customers","One key per user","No keys, only hashing"],"Each level encrypts the one below."],
   ["How often are Snowflake-managed keys rotated automatically?","Active keys get replaced after how long?",["About every 30 days"],["Every 24 hours","Every year","Never"],"Retired keys are only used to decrypt old data."],
   ["Which feature re-encrypts data whose key is more than a year old?","Policy says old data must move to new keys yearly. What do you enable?",["Periodic rekeying"],["Automatic clustering","Fail-safe","Tri-Secret Secure alone"],"Periodic rekeying is an Enterprise+ setting."],
   ["How is data protected between a client and Snowflake?","What secures traffic in transit?",["TLS encryption"],["Gzip compression","Row access policies","Result caching"],"All connections use TLS."],
   ["Which encryption standard protects data at rest?","Stored data is encrypted with what?",["AES-256"],["MD5","Base64","DES"],"Snowflake uses strong AES 256-bit encryption."],
   ["What is the minimum edition for private connectivity such as AWS PrivateLink?","Traffic must not cross the public internet. Which edition at least?",["Business Critical"],["Standard","Enterprise","Any edition"],"Private connectivity starts at Business Critical."]
  ]},
  {id:"sp", name:"Procedures and functions", q:[
   ["How do you run a stored procedure?","Which statement executes procedure CLEANUP?",["CALL cleanup();"],["SELECT cleanup();","EXEC FUNCTION cleanup;","RUN cleanup;"],"Procedures use CALL. Functions are used inside SELECT."],
   ["You need logic used inside a SELECT that returns a value per row. What do you write?","A formula should apply to each row of a query. Procedure or function?",["A user-defined function"],["A stored procedure","A task","A stream"],"UDFs return values inside queries."],
   ["Which is a typical reason to use a stored procedure?","Which job suits a procedure better than a UDF?",["Running admin steps with DDL and DML"],["Formatting one column in a SELECT","Returning a value per row","Filtering in a WHERE clause"],"Procedures can run SQL statements that change things."],
   ["What is the default execution right of a stored procedure?","You create a procedure and set nothing. Whose privileges does it use?",["Owner's rights"],["Caller's rights","PUBLIC's rights","ACCOUNTADMIN's rights"],"Default is EXECUTE AS OWNER."],
   ["Which clause makes a procedure run with the privileges of whoever calls it?","The procedure must only see what the user running it can see. What do you add?",["EXECUTE AS CALLER"],["EXECUTE AS OWNER","SECURE","RUN AS USER"],"Caller's rights also lets it use the caller's session context."],
   ["Which languages can stored procedures use? Choose TWO.","Pick TWO valid procedure languages.",["JavaScript","Snowflake Scripting (SQL)"],["HTML","R"],"SQL, JavaScript, Python, Java and Scala."],
   ["What does a UDTF return?","Which function type goes in FROM TABLE(...)?",["A set of rows (a table)"],["Exactly one value","Nothing","A file"],"A table function can return many rows."],
   ["Why mark a UDF as SECURE?","You share a function but want its code hidden. What do you do?",["To hide its definition from others"],["To make it run faster","To encrypt the input table","To let it run DDL"],"Secure UDFs protect the logic, at some cost to optimization."],
   ["What do external functions need to call code outside Snowflake?","A function must call a service behind a cloud API gateway. Which object?",["API integration"],["Storage integration","File format","Resource monitor"],"An API integration points to the proxy service."]
  ]}
 ]},
 {name:"Pipelines", color:"amber", topics:[
  {id:"pipe", name:"Snowpipe", q:[
   ["What loads files continuously as they arrive in cloud storage?","New files land all day and should load within minutes. What do you use?",["Snowpipe"],["A scheduled GET","A reader account","A directory table"],"Snowpipe loads micro-batches as files arrive."],
   ["Which compute does Snowpipe use?","Do you size a warehouse for Snowpipe?",["Snowflake-managed serverless compute"],["Your virtual warehouse","The client machine","Cloud services for free"],"Snowpipe is serverless."],
   ["How can Snowpipe learn that files arrived? Choose TWO.","Pick TWO ways a pipe is triggered.",["Cloud event notifications","REST API calls"],["A resource monitor","A clustering key"],"AUTO_INGEST uses cloud events. Or call the REST API."],
   ["How long does Snowpipe keep load history to avoid duplicates?","A pipe remembers loaded files for how many days?",["14 days"],["64 days","1 day","90 days"],"14 days on the pipe, 64 for bulk COPY."],
   ["Which option loads rows directly, without files?","An app sends row-by-row events and wants low latency. What fits?",["Snowpipe Streaming"],["PUT and COPY","External table","Data share"],"Snowpipe Streaming writes rows through channels."],
   ["What is inside a pipe definition?","A pipe is a wrapper around which statement?",["A COPY INTO statement"],["A MERGE statement","A CREATE TABLE statement","A GRANT"],"The pipe stores the COPY it should run."],
   ["Which connector streams Kafka topics into Snowflake tables?","Events sit in Kafka. What gets them in?",["Snowflake Connector for Kafka"],["Spark connector","ODBC driver","Git integration"],"The Kafka connector reads topics and loads them."]
  ]},
  {id:"str", name:"Streams and tasks", q:[
   ["What does a stream on a table record?","You need only the rows changed since last run. What do you create?",["Changes (inserts, updates, deletes)"],["A full copy of the table","Query history","Warehouse usage"],"A stream tracks change data using an offset."],
   ["When does a stream's offset move forward?","You only SELECT from a stream. Does it empty?",["When used in a committed DML statement"],["Every time you query it","Every hour","When the warehouse suspends"],"Reading alone does not consume a stream."],
   ["What is the state of a newly created task?","You created a task and nothing runs. Why?",["Suspended until you resume it"],["Running immediately","Waiting for ACCOUNTADMIN","Dropped after one run"],"Run ALTER TASK ... RESUME."],
   ["In a task graph, which task holds the schedule?","A chain of five tasks: where do you set the schedule?",["Only the root task"],["Every task","The last task","None, graphs can't be scheduled"],"Children run after their parents."],
   ["Which condition runs a task only when a stream has rows?","Avoid wasted runs when nothing changed. What goes in WHEN?",["SYSTEM$STREAM_HAS_DATA"],["SYSTEM$CLUSTERING_DEPTH","CURRENT_TIMESTAMP","QUALIFY"],"The check skips the run without using a warehouse."],
   ["Which object keeps a query result updated to a target freshness?","You want to declare the result and a lag, not write streams and tasks. What fits?",["Dynamic table"],["Temporary table","External table","Sequence"],"A dynamic table refreshes to meet TARGET_LAG."],
   ["Which TWO are stream metadata columns?","Pick the TWO columns a stream adds.",["METADATA$ACTION","METADATA$ISUPDATE"],["METADATA$CREDITS","METADATA$ROLE"],"They say what happened to each row."]
  ]}
 ]},
 {name:"Architecture", color:"blue", topics:[
  {id:"arc", name:"Layers and editions", q:[
   ["Which are Snowflake's three architecture layers? Choose THREE.","Pick the THREE layers of Snowflake.",["Cloud services","Compute","Database storage"],["Network edge","Application server"],"Services coordinate, warehouses compute, storage holds data."],
   ["Which layer handles query optimization and authentication?","Where do the optimizer and metadata live?",["Cloud services"],["Compute","Storage","The client driver"],"Cloud services is the coordinating brain."],
   ["Snowflake's architecture is best described as:","Which design does Snowflake use?",["A hybrid of shared-disk and shared-nothing"],["Pure shared-disk","Pure shared-nothing","Peer to peer"],"Central storage, independent compute clusters."],
   ["What is the minimum edition for 90-day Time Travel and column masking?","A company needs masking policies. Which edition at least?",["Enterprise"],["Standard","Business Critical","Virtual Private Snowflake"],"Masking, row access, multi-cluster and MVs start at Enterprise."],
   ["Which edition adds support for PHI under HIPAA?","A health company stores patient data. Minimum edition?",["Business Critical"],["Standard","Enterprise","Any edition"],"HIPAA and PCI support is Business Critical."],
   ["Where can Snowflake run?","Which hosting options exist?",["AWS, Azure or Google Cloud"],["On your own servers","Only AWS","Any private data center"],"Snowflake is a cloud service only."],
   ["When are cloud services charges actually billed?","Cloud services usage is free up to what?",["Above 10% of daily warehouse credits"],["Always, per query","Never","Above 50 credits a month"],"Only the amount over 10% of daily compute is charged."],
   ["What is the order from top to bottom?","Which hierarchy is right?",["Organization, account, database, schema, table"],["Account, organization, schema, database, table","Database, account, schema, table","Organization, schema, account, table"],"Accounts sit in an organization; databases hold schemas."]
  ]},
  {id:"mp", name:"Micro-partitions", q:[
   ["About how much uncompressed data is in one micro-partition?","Micro-partition size range?",["50 to 500 MB"],["1 to 5 KB","5 to 10 GB","Exactly 16 MB"],"They are small, columnar files."],
   ["Which TWO are true of micro-partitions?","Pick the TWO correct statements.",["They are immutable","They store data by column"],["You create them by hand","They are row-oriented"],"Updates write new micro-partitions."],
   ["What lets Snowflake skip micro-partitions that can't match a filter?","Why can a date filter avoid scanning most of a table?",["Metadata such as min and max values"],["B-tree indexes","The result cache","Primary keys"],"This is called pruning."],
   ["When is a clustering key worth it?","Which table is a good candidate for clustering?",["A multi-TB table filtered on the same columns"],["A 10 MB lookup table","A table rewritten every minute","Any new table"],"Reclustering costs credits, so use it on large tables."],
   ["Which clustering depth is better?","Depth 2 versus depth 40: which is well clustered?",["A lower depth"],["A higher depth","Depth does not matter","Exactly 100"],"Lower depth means less overlap."],
   ["Which function reports how well a table is clustered?","How do you check clustering quality?",["SYSTEM$CLUSTERING_INFORMATION"],["SYSTEM$STREAM_HAS_DATA","GET_DDL","INFER_SCHEMA"],"It returns depth and overlap details."],
   ["Does Snowflake enforce PRIMARY KEY on standard tables?","You insert a duplicate primary key into a standard table. Result?",["It is accepted: primary keys are not enforced"],["It is rejected","It overwrites the old row","The table locks"],"Standard tables enforce NOT NULL and CHECK, not primary, unique or foreign keys."]
  ]},
  {id:"tbl", name:"Tables and views", q:[
   ["Which table disappears at the end of the session?","Scratch data should vanish when you log off. Which table?",["Temporary"],["Transient","Permanent","External"],"Temporary tables last one session."],
   ["Which table persists across sessions but has no Fail-safe?","Staging data must stay after logout but doesn't need Fail-safe. Which table?",["Transient"],["Temporary","Permanent","Dynamic"],"Transient saves storage cost."],
   ["Which table type is read-only over files in cloud storage?","Query files in your data lake without loading them. What do you create?",["External table"],["Transient table","Temporary table","Secure view"],"External tables read staged files in place."],
   ["What is true of a materialized view?","Which statement about materialized views is right?",["It is built on a single table"],["It can join many tables","It must be refreshed by hand","It is free to maintain"],"Single table, maintained automatically with serverless credits."],
   ["How is a secure view different from a standard view?","Why use a secure view?",["Its definition and underlying data are hidden"],["It is always faster","It stores its own data","It skips privileges"],"Some optimizations are turned off to prevent leaks."],
   ["Which table format keeps data in open files in your own storage?","You need other engines to read the same tables. Which table type?",["Iceberg table"],["Temporary table","Secure table","Hybrid role"],"Iceberg is an open table format."],
   ["Sequences guarantee which of these?","What can you count on from a sequence?",["Unique values, possibly with gaps"],["No gaps","Strict insert order","Values reset daily"],"Sequence values are unique, not gap-free."]
  ]}
 ]},
 {name:"Security and governance", color:"violet", topics:[
  {id:"rol", name:"Roles and grants", q:[
   ["Snowflake grants privileges to:","Who receives privileges in Snowflake's model?",["Roles"],["Users directly only","Warehouses","Schemas"],"Privileges go to roles, roles go to users."],
   ["Which role should own custom role hierarchies?","Custom roles should roll up to which system role?",["SYSADMIN"],["PUBLIC","USERADMIN","ORGADMIN"],"Then SYSADMIN can manage their objects."],
   ["Which role is meant to create users and roles?","Least-privilege choice to add a new user?",["USERADMIN"],["ACCOUNTADMIN","SYSADMIN","PUBLIC"],"USERADMIN has CREATE USER and CREATE ROLE."],
   ["Which role holds MANAGE GRANTS by default below ACCOUNTADMIN?","Who can manage grants on any object by default?",["SECURITYADMIN"],["SYSADMIN","USERADMIN","PUBLIC"],"SECURITYADMIN manages grants and inherits USERADMIN."],
   ["Which role is granted to every user automatically?","What role does everyone have?",["PUBLIC"],["SYSADMIN","USERADMIN","ANALYST"],"Anything granted to PUBLIC is open to all."],
   ["In a managed access schema, who can grant privileges on objects?","Object owners can't grant access in this schema. Who can?",["Schema owner or a MANAGE GRANTS role"],["Any object owner","Any user with USAGE","Only PUBLIC"],"Grants are centralized."],
   ["Which access models does Snowflake combine? Choose TWO.","Pick TWO models used for access control.",["Role-based (RBAC)","Discretionary (DAC)"],["Anonymous access","IP-only access"],"Owners can grant, and grants flow through roles."],
   ["To query a table, a role needs SELECT plus:","SELECT is granted but the query still fails. What is usually missing?",["USAGE on the database and schema"],["OWNERSHIP of the table","CREATE TABLE","MANAGE GRANTS"],"You need to get into the containers first."]
  ]},
  {id:"auth", name:"Login and network", q:[
   ["What restricts logins to certain IP addresses?","Only office IPs should connect. What do you set?",["Network policy"],["Row access policy","Masking policy","Resource monitor"],"Network policies allow or block network origins."],
   ["An IP is on both the allowed and blocked list. Result?","Which wins, allow or block?",["Blocked"],["Allowed","The newest rule","Depends on the role"],"Blocked takes precedence."],
   ["Which method suits a service account without a password?","A nightly script must log in securely. Best option?",["Key-pair authentication"],["Shared password","MFA push","Browser SSO"],"RSA key pairs suit programmatic logins."],
   ["What lets staff sign in through the company identity provider?","The company uses Okta. What feature connects it?",["Federated authentication (SSO)"],["Secure view","Client Redirect","Data share"],"Snowflake is the service provider, Okta the identity provider."],
   ["A network policy is set on both the account and a user. Which applies to that user?","User-level or account-level network policy: which wins?",["The user-level one"],["The account-level one","Both are merged","Neither"],"The more specific policy wins."],
   ["Where can you find who logged in and failed logins?","Audit failed sign-ins: which view?",["LOGIN_HISTORY"],["COPY_HISTORY","STORAGE_USAGE","PIPE_USAGE_HISTORY"],"LOGIN_HISTORY records login attempts."],
   ["Which adds a second factor to a password login?","Admins need more than a password. What do you require?",["Multi-factor authentication"],["Tri-Secret Secure","Secondary roles","A reader account"],"MFA should be on for admins especially."]
  ]},
  {id:"gov", name:"Data governance", q:[
   ["Which hides column values based on the user's role at query time?","Analysts should see emails as ****. What do you use?",["Masking policy"],["Network policy","Row access policy","Clustering key"],"Dynamic masking changes what is returned, not what is stored."],
   ["Which limits the rows a role can see?","Each region manager should see only their region. What do you use?",["Row access policy"],["Masking policy","Projection policy","Tag"],"Row access policies filter rows."],
   ["What labels objects so you can track sensitive data?","You want to mark columns as PII. What do you create?",["Object tags"],["Comments only","Sequences","Streams"],"Tags are key-value labels, and can drive masking."],
   ["Which view shows who read which columns?","An auditor asks who accessed the SSN column. Where?",["ACCESS_HISTORY"],["LOGIN_HISTORY","WAREHOUSE_METERING_HISTORY","COPY_HISTORY"],"Access history is Enterprise+."],
   ["Which policy blocks queries from returning single rows, only groups?","Analysts may see averages but never individual records. Which policy?",["Aggregation policy"],["Masking policy","Network policy","Password policy"],"It requires a minimum group size."],
   ["What scans an account for security risks and recommendations?","Where do you check the account against security best practices?",["Trust Center"],["Query Profile","Marketplace","Resource monitor"],"Trust Center runs security scanners."],
   ["What shows upstream and downstream dependencies of a table?","Which feature maps where data came from and goes?",["Data lineage"],["Fail-safe","Client Redirect","Result cache"],"Lineage is visible in Snowsight."]
  ]},
  {id:"mon", name:"Cost and monitoring", q:[
   ["Which keeps usage history for up to a year, including dropped objects?","You need last spring's query history. Where do you look?",["SNOWFLAKE.ACCOUNT_USAGE"],["INFORMATION_SCHEMA","The result cache","SHOW TABLES"],"Account Usage keeps 365 days, with some delay."],
   ["Which has no latency but shorter history?","You need what happened a minute ago. Which is better?",["INFORMATION_SCHEMA"],["ACCOUNT_USAGE","Fail-safe","Trust Center"],"Information Schema is real time with limited retention."],
   ["Which TWO make up storage you pay for?","Pick TWO things counted in storage cost.",["Time Travel data","Fail-safe data"],["The result cache","Query text"],"Historical data is stored and billed."],
   ["Which can cover spending on serverless features?","Resource monitors miss Snowpipe cost. What tracks it?",["Budgets"],["A clustering key","A network policy","A masking policy"],"Resource monitors cover warehouses only."],
   ["Which view shows credits used by each warehouse?","Which warehouse cost the most last month?",["WAREHOUSE_METERING_HISTORY"],["LOGIN_HISTORY","TABLE_STORAGE_METRICS","COPY_HISTORY"],"It reports credits per warehouse per hour."],
   ["What must you do after creating an alert?","A new alert never fires. Why?",["Resume it"],["Restart the account","Grant it to PUBLIC","Cluster it"],"Alerts start suspended."],
   ["Which lets you filter cost by team or project?","Finance wants spend split by department. What helps?",["Tags on warehouses and objects"],["Sequences","Secure views","File formats"],"Tags support cost attribution."]
  ]}
 ]},
 {name:"Performance and data", color:"teal", topics:[
  {id:"cache", name:"Caching and Query Profile", q:[
   ["How long is a query result cached?","The same query reruns this afternoon with unchanged data. How long does the result last?",["24 hours, extended on reuse"],["1 hour","7 days fixed","Until logout"],"Each reuse resets 24 hours, up to 31 days."],
   ["Which TWO are needed to reuse a cached result?","Pick TWO conditions for a result cache hit.",["The query text matches","The underlying data has not changed"],["The same warehouse is running","The same session is open"],"A warehouse is not needed for a cache hit."],
   ["Where do you see which step of a query takes the time?","A query is slow. First tool to open?",["Query Profile"],["Trust Center","Data lineage","Resource monitor"],"Query Profile shows each operator."],
   ["What does heavy spilling to remote storage suggest?","Query Profile shows bytes spilled to remote storage. Meaning?",["The warehouse is short on memory"],["Too many clusters","The result cache is off","The table is shared"],"Use a bigger warehouse or process less at once."],
   ["Partitions scanned equals partitions total. What does that mean?","No pruning happened. Likely cause?",["The filter did not let Snowflake skip data"],["The query used the result cache","The warehouse was too big","The table is empty"],"Filter better, or cluster the table."],
   ["A join outputs far more rows than its inputs. What is it?","Row counts explode at a join node. Problem?",["A bad or missing join condition"],["Micro-partition pruning","Result caching","Fail-safe"],"An exploding join."],
   ["How do you turn off result reuse for testing?","Benchmarking: how do you avoid cached results?",["USE_CACHED_RESULT = FALSE"],["AUTO_SUSPEND = 0","CACHE = NONE","DROP CACHE"],"A session parameter."]
  ]},
  {id:"perf", name:"Speeding up queries", q:[
   ["Which service speeds up point lookups on a huge table?","Finding one ID among billions of rows is slow. What fits?",["Search Optimization Service"],["Query Acceleration Service","Fail-safe","Snowpipe"],"SOS is built for highly selective lookups."],
   ["Which keeps a precomputed aggregate current and rewrites queries to use it?","The same costly aggregate on one table runs all day. What helps?",["Materialized view"],["Standard view","Temporary table","Stream"],"Snowflake maintains it and can use it automatically."],
   ["Which edition is needed for Search Optimization and Query Acceleration?","SOS and QAS need at least:",["Enterprise"],["Standard","Business Critical","Any edition"],"Both are Enterprise+."],
   ["Which clause filters on the result of a window function?","Keep only the latest row per customer without a subquery. Which clause?",["QUALIFY"],["HAVING","WHERE","FILTER"],"QUALIFY is for window functions as HAVING is for aggregates."],
   ["In a clustering key, how should columns be ordered?","Date and ID in a clustering key: what order rule?",["Lowest to highest cardinality"],["Highest to lowest","Alphabetical","By data type"],"Put fewer-distinct-value columns first."],
   ["Which function gives a fast estimate of distinct values?","Exact COUNT(DISTINCT) is too slow and close is fine. Use:",["APPROX_COUNT_DISTINCT"],["COUNT_IF","RANK","LISTAGG"],"It uses an approximation algorithm."],
   ["Which function never gives two tied rows the same number?","Two rows tie. Which function still gives different numbers?",["ROW_NUMBER"],["RANK","DENSE_RANK","Neither"],"RANK repeats the number and leaves a gap."]
  ]},
  {id:"semi", name:"Semi-structured data", q:[
   ["Which data type holds any JSON value?","Which column type do you load raw JSON into?",["VARIANT"],["STRING only","BINARY","GEOMETRY"],"VARIANT stores semi-structured values."],
   ["Which turns an array into one row per element?","An order has a list of items. How do you get one row each?",["FLATTEN"],["PARSE_JSON","QUALIFY","LISTAGG"],"Use LATERAL FLATTEN."],
   ["How do you read key city inside VARIANT column v?","Which path syntax is right?",["v:city"],["v->city","v.[city]","v#city"],"Colon for the first level, then dots."],
   ["How do you remove the quotes from an extracted string value?","v:name returns \"Ann\" with quotes. Fix?",["Cast it: v:name::string"],["TRIM the table","Use FLATTEN","Re-load as CSV"],"Casting returns a plain value."],
   ["Which TWO file formats are semi-structured?","Pick TWO semi-structured formats.",["Avro","Parquet"],["JPEG","PDF"],"JSON, Avro, ORC, Parquet and XML."],
   ["Which option removes the outer brackets of a JSON array while loading?","A file is one big array and should become many rows. Which format option?",["STRIP_OUTER_ARRAY"],["SKIP_HEADER","TRIM_SPACE","PURGE"],"Each element loads as its own row."],
   ["Does v:City read the same key as v:city?","v:City and v:city: same thing?",["No, keys are case-sensitive"],["Yes, always the same","Only in FLATTEN","Only for numbers"],"The column name is not, the keys are."]
  ]}
 ]},
 {name:"Ecosystem", color:"coral", topics:[
  {id:"mkt", name:"Marketplace and apps", q:[
   ["Where do you find public datasets and apps to get in Snowflake?","You want third-party weather data without a pipeline. Where?",["Snowflake Marketplace"],["Trust Center","Query Profile","Information Schema"],"Providers publish listings there."],
   ["What is a listing that only chosen accounts can see?","Share a data product with two specific customers through a listing. Which kind?",["Private listing"],["Public listing","Reader view","Local share"],"Private listings target specific accounts."],
   ["Where does an installed Native App run?","A customer installs your app. Whose account runs it?",["The consumer's account"],["The provider's account","Snowflake's account","The user's laptop"],"The app goes to the data."],
   ["What does a provider package a Native App in?","What do you build before publishing a Native App?",["An application package"],["A failover group","A file format","A directory table"],"It holds the setup script and versions."],
   ["What lets two companies analyze combined data without seeing raw rows?","An advertiser and a retailer want overlap stats, not each other's records. What fits?",["Data Clean Room"],["Full database replication","A shared password","An external table"],"Only approved queries and aggregated results."],
   ["Which listing access types exist? Choose TWO.","Pick TWO ways a listing can be offered.",["Free","Paid"],["Per-seat only","Read-write"],"Also limited trial on the Marketplace."],
   ["Can a consumer re-share data received in a share to outside companies?","May you pass a share you received on to another organization?",["No"],["Yes, always","Only with PUBLIC","Only after cloning"],"Imported shares can't be reshared outside."]
  ]},
  {id:"tool", name:"Tools, connectors, AI", q:[
   ["What is Snowflake's web interface called?","You work in the browser. What is the UI named?",["Snowsight"],["SnowSQL","Snowpipe","Snowpark"],"Snowsight is the web UI."],
   ["Which is the command-line tool family?","You script deployments from a terminal. What do you use?",["Snowflake CLI"],["Snowsight","Streamlit","Trust Center"],"Snowflake CLI (snow), with SnowSQL as the older client."],
   ["Which lets you write DataFrame code in Python that runs inside Snowflake?","Process data with Python without pulling it out. What fits?",["Snowpark"],["ODBC","Snowpipe","Marketplace"],"Snowpark pushes the work to Snowflake."],
   ["Which are Snowflake drivers or connectors? Choose TWO.","Pick TWO ways apps connect.",["JDBC","ODBC"],["SMTP","FTP"],"Also Python, Go, .NET, Node.js and more."],
   ["Which builds Python data apps inside Snowflake?","You want an interactive app over your tables. What fits?",["Streamlit in Snowflake"],["Snowpipe","SnowSQL","Fail-safe"],"Apps run next to the data."],
   ["Which answers natural-language questions on structured data by writing SQL?","Business users want to ask questions in English over tables. What fits?",["Cortex Analyst"],["Cortex Search","Query Profile","Snowpipe"],"Analyst is text-to-SQL. Search is for text retrieval."],
   ["Which searches text documents for retrieval in AI chatbots?","A chatbot needs the right support articles. What fits?",["Cortex Search"],["Cortex Analyst","Search Optimization Service","Time Travel"],"Cortex Search does hybrid text search."],
   ["What can Snowflake's Git integration do?","Your SQL scripts live in GitHub. What can Snowflake do with them?",["Fetch and run files from the repository"],["Replace Git hosting","Merge pull requests","Encrypt commits"],"A Git repository object syncs a copy you can execute from."]
  ]}
 ]}
];

// Added after checking coverage. push() keeps existing ids stable.
(function(rows){const T={};for(const u of window.UNITS)for(const t of u.topics)T[t.id]=t;for(const r of rows)T[r[0]].q.push(r.slice(1))})([
 ["arc","A parameter is set for the account, the user and the session. Which value applies?","Account, user and session all set the same parameter. Who wins?",["Session"],["Account","User","Whichever was set first"],"The most specific level wins: session, then user, then account."],
 ["wh","What is a Gen2 standard warehouse?","Snowflake's newer generation of standard warehouses mainly offers what?",["Faster hardware and software for analytics and DML"],["Unlimited free concurrency","A GPU for every query","Storage inside the warehouse"],"Gen2 speeds up scans and delete, update and merge work."],
 ["tool","Which calls a large language model from a SQL query?","You want to classify free text inside a SELECT. What do you use?",["Cortex AI functions such as AI_CLASSIFY"],["A resource monitor","Query Acceleration","A file format"],"Cortex AI functions run as SQL functions."],
 ["tool","Where can you mix SQL, Python and notes in cells inside Snowflake?","You want cell-by-cell exploration in Snowsight. What fits?",["Snowflake Notebooks"],["Snowpipe","Trust Center","Network policy"],"Notebooks run SQL and Python against your data."],
 ["tool","Where do you store and version trained ML models in Snowflake?","A team needs versioned models callable from SQL. What fits?",["Model Registry"],["Directory table","Marketplace","Stream"],"The Snowflake ML Model Registry manages models."],
 ["tool","What lets UDF or procedure code call an outside website?","Python code in Snowflake must reach an external API. What do you create?",["External access integration"],["Storage integration","Reader account","Resource monitor"],"It pairs a network rule with secrets."],
 ["tool","Which editor add-on lets you run Snowflake SQL from your code editor?","You work in VS Code. What connects it to Snowflake?",["Snowflake extension for VS Code"],["Snowpipe","Client Redirect","Snowsight worksheets only"],"The extension runs SQL and helps with Snowpark."],
 ["rol","Which is true of a database role?","A role scoped to one database: how is it used?",["It is granted to account roles, not activated directly"],["You switch to it with USE ROLE","It can create warehouses","Every user gets it automatically"],"Grant database roles to account roles."],
 ["rol","With secondary roles on, which role authorizes CREATE statements?","You have several roles active. Which one decides who creates objects?",["The primary role"],["Any secondary role","PUBLIC only","The newest role"],"CREATE uses the primary role."],
 ["auth","What is the preferred account identifier format?","Which identifies an account in the newer style?",["orgname-accountname"],["username.schema","database-role","warehouse_region"],"Organization name plus account name. The locator is the older style."],
 ["auth","Which lets an app access Snowflake without storing the user's password?","A BI tool should connect on a user's behalf using tokens. What fits?",["OAuth"],["Masking policy","PUT","Tri-Secret Secure"],"OAuth issues access tokens."],
 ["mon","Where do logs and traces from your UDFs and procedures go?","You add logging to a procedure. Where is it collected?",["An event table"],["A stream","A directory table","The result cache"],"Event tables store logs and traces."],
 ["mon","What does Snowflake need to send email or cloud messaging alerts?","An alert should notify a queue or inbox. Which object?",["Notification integration"],["Storage integration","File format","Sequence"],"Notification integrations connect to email and messaging."],
 ["gov","Which policy stops a column from appearing in query output while still allowing it in filters?","Analysts may join on an ID but never display it. Which policy?",["Projection policy"],["Row access policy","Network policy","Password policy"],"Projection policies control whether a column can be returned."],
 ["gov","How can one masking rule cover every column labeled PII?","You don't want to assign a mask column by column. What do you use?",["Tag-based masking"],["A clustering key","A secure sequence","Time Travel"],"Attach the masking policy to the tag."],
 ["cache","Which feature flags likely performance problems in a query for you?","Snowflake can point out issues such as a poor filter. What is this called?",["Query Insights"],["Data lineage","Fail-safe","Snowpipe"],"Query Insights explains what hurt performance."],
 ["cache","Which view attributes warehouse credits to individual queries?","Finance asks what one query cost. Where do you look?",["QUERY_ATTRIBUTION_HISTORY"],["LOGIN_HISTORY","COPY_HISTORY","SHOW TABLES"],"It excludes warehouse idle time."],
 ["cpy","Why create a named file format?","Many loads share the same CSV settings. What saves repeating them?",["To reuse parsing settings across loads"],["To compress the table","To speed up the warehouse","To grant access to a stage"],"A file format object stores delimiter, header and similar settings."]
]);
