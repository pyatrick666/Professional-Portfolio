-- Initial public portfolio content. Safe to re-run: existing slugs/names are preserved.
insert into public.projects
  (slug,title,summary,status,featured,repository_url,demo_url,sort_order)
values
  ('chessmate','ChessMate','A Flutter chess game focused on a clean and playable mobile experience.','published',true,'https://github.com/pyatrick666/ChessMate','https://pyatrick666.itch.io/chessmate',1),
  ('raspberrypi-pico','Raspberry Pi Pico Projects','Embedded-system experiments using the RP2040, including temperature and humidity monitoring.','published',false,'https://github.com/pyatrick666/RaspberryPi-PICO',null,2),
  ('360-vr-cyber-awareness','360° Cyber Awareness','An interactive 360° warehouse cybersecurity awareness experience with risk hotspots and scenario questions.','published',true,'https://github.com/pyatrick666/360-VR-','https://pyatrick666.github.io/360-VR-/',3),
  ('hotel-information-table-booking','Hotel Information & Table Booking System','A full-stack hotel website concept with photo gallery, reviews, table-booking requests and owner dashboard.','published',true,'https://github.com/pyatrick666/demo-hotelsinfowithtablebookingsystem','https://patrickdev.lovable.app/#top',4),
  ('carrentalapp','CarRentalApp','A C# Windows Forms booking application with customer and rental details and SQL Server LocalDB persistence.','published',false,'https://github.com/pyatrick666/CarRentalApp',null,5)
on conflict (slug) do nothing;

insert into public.skills (name,category,status,description,published,sort_order)
values
  ('Python','Development','demonstrated','Programming and practical scripting with Python.',true,1),
  ('C#','Development','demonstrated','C# coursework and Windows desktop application development.',true,2),
  ('PHP','Development','demonstrated','PHP web development fundamentals.',true,3),
  ('Flutter','Development','demonstrated','Cross-platform mobile application development, including ChessMate.',true,4),
  ('React / Next.js','Development','developing','Building and maintaining a React and Next.js portfolio.',true,5),
  ('AI and Machine Learning with Python','AI & Machine Learning','demonstrated','Python-based AI and machine learning learning and practical work.',true,1),
  ('Networking Fundamentals','Networking & Security','demonstrated','Core networking concepts and computer systems fundamentals.',true,1),
  ('Burp Suite','Networking & Security','developing','Learning web application security testing in authorized lab environments.',true,2),
  ('Ruby','Development','developing','Currently developing Ruby programming skills.',true,6),
  ('MySQL','Databases','demonstrated','Relational database concepts and MySQL coursework.',true,1),
  ('PostgreSQL','Databases','developing','Currently learning PostgreSQL and database development.',true,2),
  ('Figma UI/UX','Design','demonstrated','UI/UX design and interface prototyping with Figma.',true,1),
  ('Canva Graphic Design','Design','demonstrated','Graphic design and visual content creation with Canva.',true,2)
on conflict (name) do nothing;
