package com.a11.service;

import com.a11.dto.UserLoginDTO;
import com.a11.entity.User;
import org.springframework.stereotype.Service;


public interface UserService {
    User login(UserLoginDTO userLoginDTO);
}
