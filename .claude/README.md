# Claude Skills for This Project

This directory contains custom Claude Code skills for this project.

## Available Skills

### 1. Playwright Test Automation (`playwright`)

A comprehensive skill for creating and managing Playwright end-to-end tests with best practices.

**Usage:**
- Type `/playwright` to invoke the skill
- Or say "write playwright test", "create e2e test", "automate scenario"

**Features:**
- Automatic setup and verification of Playwright and MCP server
- Page Object Model pattern enforcement
- Component-based architecture
- Best practices for test isolation and maintainability
- Screenshot on failure configuration
- Integration with Playwright MCP server for debugging

**Requirements Met:**
1. ✅ MCP server availability check and installation
2. ✅ Project Playwright installation with custom config
3. ✅ MCP server integration for browsing/debugging
4. ✅ Requirement clarification workflow
5. ✅ Tests stored in `tests/` folder
6. ✅ Page objects in `pages/` folder
7. ✅ Components in `components/` folder
8. ✅ No assertions in page objects
9. ✅ No raw selectors in tests
10. ✅ Screenshot on failure configured
11. ✅ Test isolation and focus enforced
12. ✅ Test verification required
13. ✅ Tests created from project root
14. ✅ MCP server usage enforced

## How Skills Work

When you invoke a skill (e.g., `/playwright`), Claude will follow the detailed instructions in the skill file to help you accomplish your task with best practices and consistency.

## Skill Location

Skills are stored in `.claude/skills/` directory in your project root.
