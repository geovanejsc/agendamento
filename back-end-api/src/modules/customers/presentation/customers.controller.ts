import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../../shared/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../../shared/dto/pagination-query.dto';
import { AuthenticatedUser } from '../../auth/contracts/auth.types';
import { CustomersManagementContract } from '../contracts/customers-management.contract';
import { toCustomerResponse } from '../contracts/customers.mapper';
import { CUSTOMERS_MANAGEMENT_CONTRACT } from '../contracts/customers.tokens';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Controller('customers')
export class CustomersController {
  constructor(
    @Inject(CUSTOMERS_MANAGEMENT_CONTRACT)
    private readonly customersManagement: CustomersManagementContract,
  ) {}

  @Post()
  async create(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Body() body: CreateCustomerDto,
  ) {
    const customer = await this.customersManagement.createCustomer(currentUser, body);
    return toCustomerResponse(customer);
  }

  @Get()
  async list(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ) {
    const customers = await this.customersManagement.listCustomers(currentUser, query);

    return {
      ...customers,
      items: customers.items.map(toCustomerResponse),
    };
  }

  @Get(':customerId')
  async getById(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('customerId') customerId: string,
  ) {
    const customer = await this.customersManagement.getCustomer(currentUser, customerId);
    return toCustomerResponse(customer);
  }

  @Patch(':customerId')
  async update(
    @CurrentUser() currentUser: AuthenticatedUser,
    @Param('customerId') customerId: string,
    @Body() body: UpdateCustomerDto,
  ) {
    const customer = await this.customersManagement.updateCustomer(
      currentUser,
      customerId,
      body,
    );
    return toCustomerResponse(customer);
  }
}
