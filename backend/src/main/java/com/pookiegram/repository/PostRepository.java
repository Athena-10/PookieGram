package com.pookiegram.repository;

import com.pookiegram.model.Post;
import com.pookiegram.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {

    Page<Post> findByAuthorOrderByCreatedAtDesc(User author, Pageable pageable);

    /** Feed: posts from followed users + own posts */
    @Query("""
        SELECT p FROM Post p
        WHERE p.author.id = :userId
        OR p.author.id IN (
            SELECT f.following.id FROM Follow f WHERE f.follower.id = :userId
        )
        ORDER BY p.createdAt DESC
    """)
    Page<Post> findFeedForUser(@Param("userId") Long userId, Pageable pageable);

    @Query("""
        SELECT p FROM Post p
        WHERE LOWER(p.caption) LIKE LOWER(CONCAT('%', :q, '%'))
        OR EXISTS (
            SELECT t FROM p.tags t WHERE LOWER(t) LIKE LOWER(CONCAT('%', :q, '%'))
        )
        ORDER BY p.createdAt DESC
    """)
    Page<Post> searchPosts(@Param("q") String query, Pageable pageable);

    long countByAuthor(User author);
}
