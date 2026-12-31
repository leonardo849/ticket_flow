import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { UsersController } from './users.controller.js';
import { UsersService } from './services/users/users.service.js';

describe('UsersController', () => {
  let controller: UsersController;
  let mockUsersService: {
    createUser: ReturnType<typeof vi.fn>;
  };
  beforeEach(async () => {
    mockUsersService = {
      createUser: vi.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
  it("should call createUser with the provided DTO", async () => {
    const dto = {
      name: 'Leonardo',
      email: 'leo@example.com',
      password: 'password123',
    };
    await controller.createUser(dto)
    expect(mockUsersService.createUser).toHaveBeenCalledWith(dto)
  })

  it("should return the result from UsersService", async () => {
    const dto = {
      name: 'Leonardo',
      email: 'leo@example.com',
      password: 'password123',
    };
    const expectedResult = {
      name: 'Leonardo',
      email: 'leo@example.com',
      password: 'password123',
    };
    mockUsersService.createUser.mockResolvedValue(expectedResult)
    const result = await controller.createUser(dto)
    expect(result).toEqual(expectedResult)
  })
  it('should propagate errors from UsersService', async () => {
    const dto = {
      name: 'Leonardo',
      email: 'leo@example.com',
      password: 'password123',
    };
  
    const error = new Error('Email already exists');
  
    mockUsersService.createUser.mockRejectedValue(error);
  
    await expect(controller.createUser(dto)).rejects.toThrow(
      'Email already exists',
    );
  });
});
