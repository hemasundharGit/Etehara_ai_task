module.exports = {
  async up(queryInterface, Sequelize, transaction) {
    await queryInterface.createTable(
      'users',
      {
        id: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false
        },
        email: {
          type: Sequelize.STRING,
          allowNull: false,
          unique: true
        },
        password_hash: {
          type: Sequelize.STRING,
          allowNull: false
        },
        role: {
          type: Sequelize.ENUM('admin', 'member'),
          allowNull: false,
          defaultValue: 'member'
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.fn('NOW')
        }
      },
      { transaction }
    );

    await queryInterface.createTable(
      'projects',
      {
        id: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false
        },
        description: {
          type: Sequelize.TEXT,
          allowNull: true
        },
        owner_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'users', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE'
        },
        status: {
          type: Sequelize.ENUM('active', 'archived'),
          allowNull: false,
          defaultValue: 'active'
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.fn('NOW')
        }
      },
      { transaction }
    );

    await queryInterface.createTable(
      'project_members',
      {
        id: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false
        },
        project_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'projects', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE'
        },
        user_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'users', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE'
        },
        role: {
          type: Sequelize.ENUM('admin', 'member'),
          allowNull: false,
          defaultValue: 'member'
        }
      },
      { transaction }
    );

    await queryInterface.addIndex('project_members', ['project_id', 'user_id'], {
      unique: true,
      name: 'project_members_project_id_user_id_unique',
      transaction
    });

    await queryInterface.createTable(
      'tasks',
      {
        id: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false
        },
        title: {
          type: Sequelize.STRING,
          allowNull: false
        },
        description: {
          type: Sequelize.TEXT,
          allowNull: true
        },
        project_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'projects', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE'
        },
        assigned_to: {
          type: Sequelize.INTEGER,
          allowNull: true,
          references: { model: 'users', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'SET NULL'
        },
        created_by: {
          type: Sequelize.INTEGER,
          allowNull: false,
          references: { model: 'users', key: 'id' },
          onUpdate: 'CASCADE',
          onDelete: 'CASCADE'
        },
        status: {
          type: Sequelize.ENUM('todo', 'in_progress', 'done'),
          allowNull: false,
          defaultValue: 'todo'
        },
        priority: {
          type: Sequelize.ENUM('low', 'medium', 'high'),
          allowNull: false,
          defaultValue: 'medium'
        },
        due_date: {
          type: Sequelize.DATEONLY,
          allowNull: true
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.fn('NOW')
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.fn('NOW')
        }
      },
      { transaction }
    );
  },

  async down(queryInterface, Sequelize, transaction) {
    await queryInterface.dropTable('tasks', { transaction });
    await queryInterface.dropTable('project_members', { transaction });
    await queryInterface.dropTable('projects', { transaction });
    await queryInterface.dropTable('users', { transaction });
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS enum_tasks_status;', { transaction });
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS enum_tasks_priority;', { transaction });
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS enum_projects_status;', { transaction });
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS enum_project_members_role;', { transaction });
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS enum_users_role;', { transaction });
  }
};
