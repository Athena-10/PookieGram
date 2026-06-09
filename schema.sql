-- ================================================================
-- PookieGram – Database Schema
-- MySQL 8.0+
-- Run this once to set up the database (Hibernate can also auto-create)
-- ================================================================

CREATE DATABASE IF NOT EXISTS pookiegram CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pookiegram;

-- ─── users ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    username   VARCHAR(30)  NOT NULL,
    email      VARCHAR(255) NOT NULL,
    full_name  VARCHAR(80),
    password   VARCHAR(255) NOT NULL,          -- BCrypt hashed
    bio        VARCHAR(200),
    avatar_url VARCHAR(500),
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    UNIQUE KEY uk_email    (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── posts ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS posts (
    id         BIGINT   NOT NULL AUTO_INCREMENT,
    user_id    BIGINT   NOT NULL,
    image_url  VARCHAR(500),
    caption    TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_posts_user  (user_id),
    KEY idx_posts_time  (created_at DESC),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── post_tags ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS post_tags (
    post_id BIGINT      NOT NULL,
    tag     VARCHAR(50) NOT NULL,

    KEY idx_tags_post (post_id),
    KEY idx_tags_tag  (tag),
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── reactions ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reactions (
    id         BIGINT      NOT NULL AUTO_INCREMENT,
    post_id    BIGINT      NOT NULL,
    user_id    BIGINT      NOT NULL,
    type       VARCHAR(20) NOT NULL DEFAULT 'WOW',
    created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uk_reaction (post_id, user_id, type),
    KEY idx_reactions_post (post_id),
    FOREIGN KEY (post_id) REFERENCES posts(id)  ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── follows ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS follows (
    id           BIGINT   NOT NULL AUTO_INCREMENT,
    follower_id  BIGINT   NOT NULL,
    following_id BIGINT   NOT NULL,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uk_follow  (follower_id, following_id),
    KEY idx_follows_follower  (follower_id),
    KEY idx_follows_following (following_id),
    FOREIGN KEY (follower_id)  REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── comments ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comments (
    id         BIGINT   NOT NULL AUTO_INCREMENT,
    post_id    BIGINT   NOT NULL,
    user_id    BIGINT   NOT NULL,
    text       TEXT     NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_comments_post (post_id),
    KEY idx_comments_user (user_id),
    FOREIGN KEY (post_id) REFERENCES posts(id)  ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ================================================================
-- Sample seed data (passwords are BCrypt of "password123")
-- ================================================================
INSERT IGNORE INTO users (username, email, full_name, password, bio)
VALUES
  ('pookie_admin',  'admin@pookiegram.com',   'Pookie Admin',   '$2a$12$LFPQOjxlAfCXU2xHxp4JGefTwn5qNdAQlFpqKzJAQMM2q6FJvUiEy', 'The original pookie 🌸'),
  ('starshine_sue',  'sue@example.com',        'Starshine Sue',  '$2a$12$LFPQOjxlAfCXU2xHxp4JGefTwn5qNdAQlFpqKzJAQMM2q6FJvUiEy', 'spreading sparkles ✨'),
  ('aesthetic_amy',  'amy@example.com',        'Aesthetic Amy',  '$2a$12$LFPQOjxlAfCXU2xHxp4JGefTwn5qNdAQlFpqKzJAQMM2q6FJvUiEy', 'vibes only 💅');
