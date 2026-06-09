package com.pookiegram.repository;

import com.pookiegram.model.Post;
import com.pookiegram.model.Reaction;
import com.pookiegram.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReactionRepository extends JpaRepository<Reaction, Long> {

    Optional<Reaction> findByPostAndUserAndType(Post post, User user, String type);
    long countByPostAndType(Post post, String type);
    boolean existsByPostAndUserAndType(Post post, User user, String type);
    void deleteByPostAndUserAndType(Post post, User user, String type);
}
