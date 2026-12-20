-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: classical_dance
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.24.04.6

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `Banner`
--

INSERT INTO `Banner` VALUES (1,'Celebrating India’s Classical Dance Heritage','/images/classical-dance-banner.png','Celebrating India\'s Classical Dance Heritage',NULL,1,1,'2026-12-17 09:09:35.486','2026-12-17 09:09:35.486');

--
-- Dumping data for table `Event`
--

INSERT INTO `Event` VALUES (1,'Festival','Classical Dance Festival 2027','Mar 14 – Mar 16, 2027','Kalakshetra Auditorium, Chennai','/images/event-festival.png',NULL,NULL,1,1,'2026-12-17 09:09:35.509','2026-12-17 09:09:35.509',NULL,NULL,NULL,0,NULL,NULL,1,NULL,NULL,NULL),(2,'Competition','All India Classical Dance Competition','Apr 05, 2027','Ravindra Bhavan, Bengaluru','/images/event-competition.png',NULL,NULL,2,1,'2026-12-17 09:09:35.509','2026-12-17 09:09:35.509',NULL,NULL,NULL,0,NULL,NULL,1,NULL,NULL,NULL),(3,'Workshop','Bharatanatyam Masterclass','Apr 12 – Apr 13, 2027','Nritya Arangam, Hyderabad','/images/event-workshop.png',NULL,NULL,3,1,'2026-12-17 09:09:35.509','2026-12-17 09:09:35.509',NULL,NULL,NULL,0,NULL,NULL,1,NULL,NULL,NULL);

--
-- Dumping data for table `EventBooking`
--


--
-- Dumping data for table `EventCategory`
--

INSERT INTO `EventCategory` VALUES (1,'Festival','Festivals','Landmark','TICKETS',1,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(2,'Competition','Competitions','Trophy','REGISTER',2,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(3,'Performance','Performances','Theater','TICKETS',3,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(4,'Workshop','Workshops','UsersRound','REGISTER',4,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(5,'Arangetram','Arangetram','Flower2','TICKETS',5,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(6,'Online','Online Events','MonitorPlay','REGISTER',6,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404');

--
-- Dumping data for table `EventSubmission`
--


--
-- Dumping data for table `HomeItem`
--

INSERT INTO `HomeItem` VALUES (1,'QUICK_LINK','Events & Festivals','Performances, celebrations\nand cultural gatherings','CalendarDays',NULL,'/events',1,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(2,'QUICK_LINK','Competitions','Participate and showcase\nyour talent','Trophy',NULL,'/events',2,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(3,'QUICK_LINK','Workshops & Masterclasses','Learn from renowned experts','GraduationCap',NULL,'/events',3,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(4,'QUICK_LINK','Academy Programs','Courses, training\nand certifications','UsersRound',NULL,'/academies',4,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(5,'QUICK_LINK','Dance Heritage','History, traditions\nand insights','BookOpen',NULL,'/dance-forms',5,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(6,'DANCE_FORM','Bharatanatyam',NULL,NULL,'/images/dance/bharatanatyam.png',NULL,1,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(7,'DANCE_FORM','Kathak',NULL,NULL,'/images/dance/kathak.png',NULL,2,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(8,'DANCE_FORM','Kuchipudi',NULL,NULL,'/images/dance/kuchipudi.png',NULL,3,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(9,'DANCE_FORM','Odissi',NULL,NULL,'/images/dance/odissi.png',NULL,4,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(10,'DANCE_FORM','Kathakali',NULL,NULL,'/images/dance/kathakali.png',NULL,5,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(11,'DANCE_FORM','Mohiniyattam',NULL,NULL,'/images/dance/mohiniyattam.png',NULL,6,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(12,'DANCE_FORM','Manipuri',NULL,NULL,'/images/dance/manipuri.png',NULL,7,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(13,'DANCE_FORM','Sattriya',NULL,NULL,'/images/dance/sattriya.png',NULL,8,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(14,'COMMUNITY','Learn with Experts','Gain knowledge and skills\nfrom experienced professionals','GraduationCap',NULL,NULL,1,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(15,'COMMUNITY','Showcase Your Talent','Participate in events\nand competitions','UsersRound',NULL,NULL,2,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(16,'COMMUNITY','Connect & Collaborate','Build meaningful\ncommunity partnerships','Handshake',NULL,NULL,3,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(17,'COMMUNITY','Explore Knowledge','Access curated resources\nand learning materials','Layers',NULL,NULL,4,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(18,'LEARN','Performance Videos','Watch curated performances and highlights.',NULL,'/images/learn-videos.png',NULL,1,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(19,'LEARN','Articles & Insights','Read about history, techniques and traditions.',NULL,'/images/learn-articles.png',NULL,2,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(20,'LEARN','Photo Gallery','Explore moments from performances and events.',NULL,'/images/learn-gallery.png',NULL,3,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499');

--
-- Dumping data for table `MarketCategory`
--

INSERT INTO `MarketCategory` VALUES (1,'Dance Costumes','Traditional costumes, stitching & custom designs','/images/market/cat-costumes.png',1,1,'2026-12-18 11:10:38.445','2026-12-18 11:10:38.445'),(2,'Jewellery','Temple jewellery, ornaments & accessories','/images/market/cat-jewellery.png',2,1,'2026-12-18 11:10:38.456','2026-12-18 11:10:38.456'),(3,'Dance Accessories','Ghungroo, makeup & hair accessories','/images/market/cat-accessories.png',3,1,'2026-12-18 11:10:38.466','2026-12-18 11:10:38.466'),(4,'Costume Rentals','Rent costumes & jewellery for performances','/images/market/cat-rentals.png',4,1,'2026-12-18 11:10:38.476','2026-12-18 11:10:38.476'),(5,'Venues & Studios','Auditoriums, halls & practice spaces','/images/market/cat-venues.png',5,1,'2026-12-18 11:10:38.484','2026-12-18 11:10:38.484'),(6,'Professional Services','Photography, makeup, music & event services','/images/market/cat-services.png',6,1,'2026-12-18 11:10:38.494','2026-12-18 11:10:38.494');

--
-- Dumping data for table `MarketProduct`
--

INSERT INTO `MarketProduct` VALUES (1,'Bharatanatyam Costume (Silk)','Costume',1,8500,'/images/market/prod-costume.png',NULL,1,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505'),(2,'Temple Jewellery Set','Jewellery',2,4200,'/images/market/prod-jewellery.png',NULL,2,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505'),(3,'Professional Ghungroo (100 Bells)','Accessory',3,1800,'/images/market/prod-ghungroo.png',NULL,3,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505'),(4,'Dance Makeup Kit (Classical)','Accessory',3,2400,'/images/market/prod-makeup.png',NULL,4,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505'),(5,'Hair Decoration Set (Jada & Flowers)','Accessory',3,650,'/images/market/prod-hair.png',NULL,5,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505');

--
-- Dumping data for table `MarketVendor`
--

INSERT INTO `MarketVendor` VALUES (1,'Natya Vastra','Costumes & Rentals',4.8,128,'Shirt',1,1,'2026-12-18 11:10:38.516','2026-12-18 11:10:38.516'),(2,'Abharana Arts','Dance Jewellery',4.7,95,'Gem',2,1,'2026-12-18 11:10:38.516','2026-12-18 11:10:38.516'),(3,'Nritya Accessories','Accessories & Props',4.9,67,'Bell',3,1,'2026-12-18 11:10:38.516','2026-12-18 11:10:38.516'),(4,'Ranga Studio','Photography & Videography',4.8,142,'Video',4,1,'2026-12-18 11:10:38.516','2026-12-18 11:10:38.516');

--
-- Dumping data for table `PasswordResetToken`
--


--
-- Dumping data for table `SiteSetting`
--

INSERT INTO `SiteSetting` VALUES ('community_title','A Unified Platform for the Classical Dance Community','2026-12-17 09:09:35.565'),('dance_subtitle','Explore the rich heritage, philosophy, technique and cultural significance of India\'s eight classical dance forms.','2026-12-17 09:09:35.532'),('dance_title','The Eight Indian Classical Dance Forms','2026-12-17 09:09:35.516'),('events_subtitle','Competitions, performances, festivals, workshops and more from across India.','2026-12-17 09:09:35.558'),('events_title','Upcoming Events','2026-12-17 09:09:35.543'),('learn_title','Learn & Explore','2026-12-17 09:09:35.572');

--
-- Dumping data for table `User`
--

INSERT INTO `User` VALUES (1,NULL,NULL,'8792935057',NULL,'VISITOR',1,'2026-12-16 12:36:45.221','2026-12-16 12:48:49.804',NULL,1),(2,'Site Admin','achavan@alchmi.com',NULL,'$2b$10$YHa1/.OoPaKaq7/faiAPHOqat7N4DMTv9TDnm0j/O6gLlbA6M7oxK','ADMIN',1,'2026-12-16 13:24:35.202','2026-12-18 11:14:17.414',NULL,1),(3,'Site Admin','ashwinichavan654@gmail.com',NULL,'$2b$10$Emb1HSPYrEEtdi2hLWq24Oow3b4g27jhhtPlsnssWX8YkeJrGT4..','ADMIN',1,'2026-12-17 09:07:52.113','2026-12-17 09:09:35.469',NULL,1),(4,'ashwini chavan','ashwinichavan6542@gmail.com','8792935056','$2b$10$p0TTAbifrJjj6TLXfabuyuiou5NrN7DEDbNQ/z0kzUDFmqHcRPl9G','VENDOR',0,'2026-12-17 09:49:07.601','2026-12-17 09:49:07.601','N Costumes',0);
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-20  6:55:30
