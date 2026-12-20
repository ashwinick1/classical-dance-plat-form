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
-- Table structure for table `Banner`
--

DROP TABLE IF EXISTS `Banner`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Banner` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imageUrl` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `altText` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `linkUrl` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Banner`
--

LOCK TABLES `Banner` WRITE;
/*!40000 ALTER TABLE `Banner` DISABLE KEYS */;
INSERT INTO `Banner` VALUES (1,'Celebrating India’s Classical Dance Heritage','/images/classical-dance-banner.png','Celebrating India\'s Classical Dance Heritage',NULL,1,1,'2026-12-17 09:09:35.486','2026-12-17 09:09:35.486');
/*!40000 ALTER TABLE `Banner` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Event`
--

DROP TABLE IF EXISTS `Event`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Event` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dateLabel` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `imageUrl` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `linkUrl` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `endDate` datetime(3) DEFAULT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `danceForm` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `isFree` tinyint(1) NOT NULL DEFAULT '0',
  `organizer` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` int DEFAULT NULL,
  `showOnHome` tinyint(1) NOT NULL DEFAULT '1',
  `startDate` datetime(3) DEFAULT NULL,
  `venue` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bookingMode` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Event`
--

LOCK TABLES `Event` WRITE;
/*!40000 ALTER TABLE `Event` DISABLE KEYS */;
INSERT INTO `Event` VALUES (1,'Festival','Classical Dance Festival 2027','Mar 14 – Mar 16, 2027','Kalakshetra Auditorium, Chennai','/images/event-festival.png',NULL,NULL,1,1,'2026-12-17 09:09:35.509','2026-12-17 09:09:35.509',NULL,NULL,NULL,0,NULL,NULL,1,NULL,NULL,NULL),(2,'Competition','All India Classical Dance Competition','Apr 05, 2027','Ravindra Bhavan, Bengaluru','/images/event-competition.png',NULL,NULL,2,1,'2026-12-17 09:09:35.509','2026-12-17 09:09:35.509',NULL,NULL,NULL,0,NULL,NULL,1,NULL,NULL,NULL),(3,'Workshop','Bharatanatyam Masterclass','Apr 12 – Apr 13, 2027','Nritya Arangam, Hyderabad','/images/event-workshop.png',NULL,NULL,3,1,'2026-12-17 09:09:35.509','2026-12-17 09:09:35.509',NULL,NULL,NULL,0,NULL,NULL,1,NULL,NULL,NULL);
/*!40000 ALTER TABLE `Event` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `EventBooking`
--

DROP TABLE IF EXISTS `EventBooking`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `EventBooking` (
  `id` int NOT NULL AUTO_INCREMENT,
  `eventId` int NOT NULL,
  `kind` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `seats` int NOT NULL DEFAULT '1',
  `note` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NEW',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `EventBooking_eventId_idx` (`eventId`),
  CONSTRAINT `EventBooking_eventId_fkey` FOREIGN KEY (`eventId`) REFERENCES `Event` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `EventBooking`
--

LOCK TABLES `EventBooking` WRITE;
/*!40000 ALTER TABLE `EventBooking` DISABLE KEYS */;
/*!40000 ALTER TABLE `EventBooking` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `EventCategory`
--

DROP TABLE IF EXISTS `EventCategory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `EventCategory` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `label` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `defaultBooking` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TICKETS',
  `sortOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `EventCategory_name_key` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `EventCategory`
--

LOCK TABLES `EventCategory` WRITE;
/*!40000 ALTER TABLE `EventCategory` DISABLE KEYS */;
INSERT INTO `EventCategory` VALUES (1,'Festival','Festivals','Landmark','TICKETS',1,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(2,'Competition','Competitions','Trophy','REGISTER',2,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(3,'Performance','Performances','Theater','TICKETS',3,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(4,'Workshop','Workshops','UsersRound','REGISTER',4,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(5,'Arangetram','Arangetram','Flower2','TICKETS',5,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404'),(6,'Online','Online Events','MonitorPlay','REGISTER',6,1,'2026-12-18 11:10:38.404','2026-12-18 11:10:38.404');
/*!40000 ALTER TABLE `EventCategory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `EventSubmission`
--

DROP TABLE IF EXISTS `EventSubmission`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `EventSubmission` (
  `id` int NOT NULL AUTO_INCREMENT,
  `organizerName` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `eventType` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `danceForm` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `startDate` datetime(3) NOT NULL,
  `endDate` datetime(3) DEFAULT NULL,
  `venue` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isFree` tinyint(1) NOT NULL DEFAULT '0',
  `price` int DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NEW',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `EventSubmission`
--

LOCK TABLES `EventSubmission` WRITE;
/*!40000 ALTER TABLE `EventSubmission` DISABLE KEYS */;
/*!40000 ALTER TABLE `EventSubmission` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `HomeItem`
--

DROP TABLE IF EXISTS `HomeItem`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `HomeItem` (
  `id` int NOT NULL AUTO_INCREMENT,
  `section` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `icon` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imageUrl` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `linkUrl` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `HomeItem_section_idx` (`section`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `HomeItem`
--

LOCK TABLES `HomeItem` WRITE;
/*!40000 ALTER TABLE `HomeItem` DISABLE KEYS */;
INSERT INTO `HomeItem` VALUES (1,'QUICK_LINK','Events & Festivals','Performances, celebrations\nand cultural gatherings','CalendarDays',NULL,'/events',1,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(2,'QUICK_LINK','Competitions','Participate and showcase\nyour talent','Trophy',NULL,'/events',2,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(3,'QUICK_LINK','Workshops & Masterclasses','Learn from renowned experts','GraduationCap',NULL,'/events',3,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(4,'QUICK_LINK','Academy Programs','Courses, training\nand certifications','UsersRound',NULL,'/academies',4,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(5,'QUICK_LINK','Dance Heritage','History, traditions\nand insights','BookOpen',NULL,'/dance-forms',5,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(6,'DANCE_FORM','Bharatanatyam',NULL,NULL,'/images/dance/bharatanatyam.png',NULL,1,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(7,'DANCE_FORM','Kathak',NULL,NULL,'/images/dance/kathak.png',NULL,2,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(8,'DANCE_FORM','Kuchipudi',NULL,NULL,'/images/dance/kuchipudi.png',NULL,3,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(9,'DANCE_FORM','Odissi',NULL,NULL,'/images/dance/odissi.png',NULL,4,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(10,'DANCE_FORM','Kathakali',NULL,NULL,'/images/dance/kathakali.png',NULL,5,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(11,'DANCE_FORM','Mohiniyattam',NULL,NULL,'/images/dance/mohiniyattam.png',NULL,6,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(12,'DANCE_FORM','Manipuri',NULL,NULL,'/images/dance/manipuri.png',NULL,7,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(13,'DANCE_FORM','Sattriya',NULL,NULL,'/images/dance/sattriya.png',NULL,8,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(14,'COMMUNITY','Learn with Experts','Gain knowledge and skills\nfrom experienced professionals','GraduationCap',NULL,NULL,1,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(15,'COMMUNITY','Showcase Your Talent','Participate in events\nand competitions','UsersRound',NULL,NULL,2,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(16,'COMMUNITY','Connect & Collaborate','Build meaningful\ncommunity partnerships','Handshake',NULL,NULL,3,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(17,'COMMUNITY','Explore Knowledge','Access curated resources\nand learning materials','Layers',NULL,NULL,4,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(18,'LEARN','Performance Videos','Watch curated performances and highlights.',NULL,'/images/learn-videos.png',NULL,1,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(19,'LEARN','Articles & Insights','Read about history, techniques and traditions.',NULL,'/images/learn-articles.png',NULL,2,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499'),(20,'LEARN','Photo Gallery','Explore moments from performances and events.',NULL,'/images/learn-gallery.png',NULL,3,1,'2026-12-17 09:09:35.499','2026-12-17 09:09:35.499');
/*!40000 ALTER TABLE `HomeItem` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `MarketCategory`
--

DROP TABLE IF EXISTS `MarketCategory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `MarketCategory` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `text` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `imageUrl` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `MarketCategory`
--

LOCK TABLES `MarketCategory` WRITE;
/*!40000 ALTER TABLE `MarketCategory` DISABLE KEYS */;
INSERT INTO `MarketCategory` VALUES (1,'Dance Costumes','Traditional costumes, stitching & custom designs','/images/market/cat-costumes.png',1,1,'2026-12-18 11:10:38.445','2026-12-18 11:10:38.445'),(2,'Jewellery','Temple jewellery, ornaments & accessories','/images/market/cat-jewellery.png',2,1,'2026-12-18 11:10:38.456','2026-12-18 11:10:38.456'),(3,'Dance Accessories','Ghungroo, makeup & hair accessories','/images/market/cat-accessories.png',3,1,'2026-12-18 11:10:38.466','2026-12-18 11:10:38.466'),(4,'Costume Rentals','Rent costumes & jewellery for performances','/images/market/cat-rentals.png',4,1,'2026-12-18 11:10:38.476','2026-12-18 11:10:38.476'),(5,'Venues & Studios','Auditoriums, halls & practice spaces','/images/market/cat-venues.png',5,1,'2026-12-18 11:10:38.484','2026-12-18 11:10:38.484'),(6,'Professional Services','Photography, makeup, music & event services','/images/market/cat-services.png',6,1,'2026-12-18 11:10:38.494','2026-12-18 11:10:38.494');
/*!40000 ALTER TABLE `MarketCategory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `MarketProduct`
--

DROP TABLE IF EXISTS `MarketProduct`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `MarketProduct` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tag` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `categoryId` int DEFAULT NULL,
  `price` int DEFAULT NULL,
  `imageUrl` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `MarketProduct_categoryId_idx` (`categoryId`),
  CONSTRAINT `MarketProduct_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `MarketCategory` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `MarketProduct`
--

LOCK TABLES `MarketProduct` WRITE;
/*!40000 ALTER TABLE `MarketProduct` DISABLE KEYS */;
INSERT INTO `MarketProduct` VALUES (1,'Bharatanatyam Costume (Silk)','Costume',1,8500,'/images/market/prod-costume.png',NULL,1,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505'),(2,'Temple Jewellery Set','Jewellery',2,4200,'/images/market/prod-jewellery.png',NULL,2,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505'),(3,'Professional Ghungroo (100 Bells)','Accessory',3,1800,'/images/market/prod-ghungroo.png',NULL,3,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505'),(4,'Dance Makeup Kit (Classical)','Accessory',3,2400,'/images/market/prod-makeup.png',NULL,4,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505'),(5,'Hair Decoration Set (Jada & Flowers)','Accessory',3,650,'/images/market/prod-hair.png',NULL,5,1,'2026-12-18 11:10:38.505','2026-12-18 11:10:38.505');
/*!40000 ALTER TABLE `MarketProduct` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `MarketVendor`
--

DROP TABLE IF EXISTS `MarketVendor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `MarketVendor` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `rating` double DEFAULT NULL,
  `reviews` int DEFAULT NULL,
  `icon` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sortOrder` int NOT NULL DEFAULT '0',
  `isActive` tinyint(1) NOT NULL DEFAULT '1',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `MarketVendor`
--

LOCK TABLES `MarketVendor` WRITE;
/*!40000 ALTER TABLE `MarketVendor` DISABLE KEYS */;
INSERT INTO `MarketVendor` VALUES (1,'Natya Vastra','Costumes & Rentals',4.8,128,'Shirt',1,1,'2026-12-18 11:10:38.516','2026-12-18 11:10:38.516'),(2,'Abharana Arts','Dance Jewellery',4.7,95,'Gem',2,1,'2026-12-18 11:10:38.516','2026-12-18 11:10:38.516'),(3,'Nritya Accessories','Accessories & Props',4.9,67,'Bell',3,1,'2026-12-18 11:10:38.516','2026-12-18 11:10:38.516'),(4,'Ranga Studio','Photography & Videography',4.8,142,'Video',4,1,'2026-12-18 11:10:38.516','2026-12-18 11:10:38.516');
/*!40000 ALTER TABLE `MarketVendor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `OtpCode`
--

DROP TABLE IF EXISTS `OtpCode`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `OtpCode` (
  `id` int NOT NULL AUTO_INCREMENT,
  `phone` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `verificationId` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiresAt` datetime(3) NOT NULL,
  `attempts` int NOT NULL DEFAULT '0',
  `consumed` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `OtpCode_verificationId_key` (`verificationId`),
  KEY `OtpCode_phone_idx` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `OtpCode`
--

LOCK TABLES `OtpCode` WRITE;
/*!40000 ALTER TABLE `OtpCode` DISABLE KEYS */;
INSERT INTO `OtpCode` VALUES (1,'8792935057','203bc559814b480b5097811f79234a87:cc98a6998273662ed5da015ff008ed0a3199ac8515066edad3d6a910727699a9','2026-12-16 12:29:07.124',0,1,'2026-12-16 12:24:07.125'),(2,'8792935057','4f213db22ffbdb1787d400c5ed845f60:fbc19ff8c3e9e44f002c3352a98e5056323c8fb9c2d1ac56846cca6f0bb2f1d1','2026-12-16 12:41:27.418',1,1,'2026-12-16 12:36:27.419'),(3,'8792935057','7ce100f5e565050a54c307a85f22a520:50a513e0db3d3d1391d1532f9a44fd61c411fd65fb1d967de3771d9cefe346c6','2026-12-16 12:45:21.486',0,1,'2026-12-16 12:40:21.488'),(4,'8792935057','35d3dfc651d71518051711b56ba4ad4f:f6b79d3e14c61f60ff08847ba7d6755e6391aa8b763e8bb38903aaef96fee70e','2026-12-16 12:48:50.716',0,1,'2026-12-16 12:43:50.717'),(5,'8792935057','364c38262108e583fb08b00f0b9d84c0:00b75bd0306cc0160eaa1d5b5f6cc3d4130e7bcf03e155b3e34a5a55e9313776','2026-12-16 12:53:30.208',1,1,'2026-12-16 12:48:30.209');
/*!40000 ALTER TABLE `OtpCode` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `PasswordResetToken`
--

DROP TABLE IF EXISTS `PasswordResetToken`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `PasswordResetToken` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `tokenHash` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiresAt` datetime(3) NOT NULL,
  `used` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `PasswordResetToken_tokenHash_key` (`tokenHash`),
  KEY `PasswordResetToken_userId_idx` (`userId`),
  CONSTRAINT `PasswordResetToken_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `PasswordResetToken`
--

LOCK TABLES `PasswordResetToken` WRITE;
/*!40000 ALTER TABLE `PasswordResetToken` DISABLE KEYS */;
/*!40000 ALTER TABLE `PasswordResetToken` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `SiteSetting`
--

DROP TABLE IF EXISTS `SiteSetting`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `SiteSetting` (
  `key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `SiteSetting`
--

LOCK TABLES `SiteSetting` WRITE;
/*!40000 ALTER TABLE `SiteSetting` DISABLE KEYS */;
INSERT INTO `SiteSetting` VALUES ('community_title','A Unified Platform for the Classical Dance Community','2026-12-17 09:09:35.565'),('dance_subtitle','Explore the rich heritage, philosophy, technique and cultural significance of India\'s eight classical dance forms.','2026-12-17 09:09:35.532'),('dance_title','The Eight Indian Classical Dance Forms','2026-12-17 09:09:35.516'),('events_subtitle','Competitions, performances, festivals, workshops and more from across India.','2026-12-17 09:09:35.558'),('events_title','Upcoming Events','2026-12-17 09:09:35.543'),('learn_title','Learn & Explore','2026-12-17 09:09:35.572');
/*!40000 ALTER TABLE `SiteSetting` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `User`
--

DROP TABLE IF EXISTS `User`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `User` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `passwordHash` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('VISITOR','ARTIST','ACADEMY','ORGANIZER','VENDOR','ADMIN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'VISITOR',
  `isApproved` tinyint(1) NOT NULL DEFAULT '0',
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `orgName` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phoneVerified` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `User_email_key` (`email`),
  UNIQUE KEY `User_phone_key` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `User`
--

LOCK TABLES `User` WRITE;
/*!40000 ALTER TABLE `User` DISABLE KEYS */;
INSERT INTO `User` VALUES (1,NULL,NULL,'8792935057',NULL,'VISITOR',1,'2026-12-16 12:36:45.221','2026-12-16 12:48:49.804',NULL,1),(2,'Site Admin','achavan@alchmi.com',NULL,'$2b$10$YHa1/.OoPaKaq7/faiAPHOqat7N4DMTv9TDnm0j/O6gLlbA6M7oxK','ADMIN',1,'2026-12-16 13:24:35.202','2026-12-18 11:14:17.414',NULL,1),(3,'Site Admin','ashwinichavan654@gmail.com',NULL,'$2b$10$Emb1HSPYrEEtdi2hLWq24Oow3b4g27jhhtPlsnssWX8YkeJrGT4..','ADMIN',1,'2026-12-17 09:07:52.113','2026-12-17 09:09:35.469',NULL,1),(4,'ashwini chavan','ashwinichavan6542@gmail.com','8792935056','$2b$10$p0TTAbifrJjj6TLXfabuyuiou5NrN7DEDbNQ/z0kzUDFmqHcRPl9G','VENDOR',0,'2026-12-17 09:49:07.601','2026-12-17 09:49:07.601','N Costumes',0);
/*!40000 ALTER TABLE `User` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES ('53ab893e-edf5-4f2f-9bf9-669e8c0dd820','127ddcca1e176c6a2976a2d6304efa7fe41626cbd7f10d38f0d5952f890a0061','2026-12-15 12:09:55.174','20261215120955_init',NULL,NULL,'2026-12-15 12:09:55.130',1);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'classical_dance'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-20  6:37:20
